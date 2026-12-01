/**
 * Тонкая типизированная обёртка над встроенной локализацией amoCRM (план §11).
 *
 * Источник строк — i18n/*.json виджета, загружаемые amoCRM в self.langs /
 * self.i18n('<section>'). Собственный JSON-каталог переводов и определение
 * языка не создаются.
 */

import { logger } from '../logger';
import { amoSelf } from '../amo/amo-self';

/**
 * Секции локализации виджета. Пополняются по мере добавления ключей в
 * i18n/ru.json и i18n/en.json.
 */
export interface LocaleSections {
  widget: {
    name: string;
    description: string;
    short_description: string;
  };
  greeting: string;
  button: {
    send: string;
    reset: string;
  };
}

/**
 * Ошибка отсутствующего ключа локализации: возвращается ключ и пишется
 * предупреждение в логгер.
 */
export function t<Section extends keyof LocaleSections>(
  section: Section,
  key: string,
): string {
  const translations = amoSelf.i18n?.(section) as
    | LocaleSections[Section]
    | undefined;
  const value = translations?.[key as keyof LocaleSections[Section]];

  if (typeof value !== 'string') {
    logger.warn(`i18n key not found: ${section}.${key}`, {
      section,
      key,
      available: Object.keys(translations || {}),
    });
    return key;
  }

  return value;
}

/**
 * Проверка совпадения набора ключей между локалями (для тестов/скрипта).
 * Возвращает массив отсутствующих ключей в target по сравнению с source.
 */
export function diffLocaleKeys(
  source: Record<string, unknown>,
  target: Record<string, unknown>,
): string[] {
  const missing: string[] = [];
  for (const key of Object.keys(source)) {
    if (!(key in target)) {
      missing.push(key);
    } else {
      const srcVal = source[key];
      const tgtVal = target[key];
      const srcIsObj = srcVal !== null && typeof srcVal === 'object' && !Array.isArray(srcVal);
      const tgtIsObj = tgtVal !== null && typeof tgtVal === 'object' && !Array.isArray(tgtVal);
      if (srcIsObj && tgtIsObj) {
        missing.push(...diffLocaleKeys(srcVal as Record<string, unknown>, tgtVal as Record<string, unknown>));
      }
    }
  }
  return missing;
}
