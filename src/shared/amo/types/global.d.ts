/**
 * Глобальные runtime-объекты amoCRM (план §7).
 *
 * amoCRM предоставляет AMOCRM, APP глобально. Декларации отмечены как
 * неподтверждённые официальной документацией там, где сигнатуры требуют
 * верификации (этап 5 plans).
 *
 * Примечание: `self` не объявляется здесь, т.к. уже присутствует в lib.dom;
 * типизированный доступ к amoCRM-форме `self` — через shared/amo/amo-self.
 * Файл является модулем, чтобы типы AmoCRM можно было импортировать
 * через `import type { AmoCRM } from './types/global'`.
 */

/**
 * Типы API amoCRM (импортируются в amo-self и других модулях).
 */
export declare namespace AmoCRM {
  /**
   * Параметры виджета, доступные через self.params.
   */
  interface Params {
    path?: string;
    widget_code?: string;
    locale?: string;
    current_cards?: Record<string, unknown>;
    current_list?: Record<string, unknown>;
    amojo_app?: Record<string, unknown>;
    [key: string]: unknown;
  }

  /**
   * self.i18n(section) возвращает объект переводов секции.
   */
  interface Langs {
    [section: string]: Record<string, string>;
  }
}

/**
 * Глобальный объект AMOCRM (предоставляется amoCRM).
 */
declare const AMOCRM: {
  constant?(name: string): unknown;
  [key: string]: unknown;
};

/**
 * Глобальный объект APP (предоставляется amoCRM).
 */
declare const APP: {
  data: {
    current_card?: Record<string, unknown>;
    current_list?: Record<string, unknown>;
  };
  getWidgetsArea?(): string;
  constant?(name: string, value?: unknown): unknown;
  [key: string]: unknown;
};

/**
 * Node.js process (только для чтения NODE_ENV в shared/config).
 * Используется в сборке, не в runtime виджета в портале.
 */
declare global {
  const process: {
    env: Record<string, string>;
    [key: string]: unknown;
  };
}
