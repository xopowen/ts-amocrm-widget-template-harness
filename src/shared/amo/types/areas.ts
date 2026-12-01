/**
 * Области подключения виджетов amoCRM.
 *
 * Список актуальных UI-локаций и локаций-хуков фиксируется в плане (§5).
 * Каждая UI-локация в manifest должна иметь суффикс правой колонки `-0` или `-1`.
 */

export type Area =
  | 'lcard'
  | 'ccard'
  | 'cucard'
  | 'comcard'
  | 'llist'
  | 'clist'
  | 'tlist'
  | 'culist'
  | 'tline'
  | 'tcalendar'
  | 'settings'
  | 'advanced_settings'
  | 'digital_pipeline'
  | 'whatsapp_modal'
  | 'mobile_card'
  | 'salesbot_designer'
  | 'sms'
  | 'amma'
  | 'amoforms'
  | 'lead_sources'
  | 'card_sdk'
  | 'catalogs'
  | 'everywhere';

/**
 * Полное название локации с суффиксом правой колонки (для UI-областей)
 * или без суффикса (для локаций-хуков).
 */
export type Location = `${Area}-0` | `${Area}-1` | Area;

/**
 * Нормализует переданную строку в Area, отрезая суффикс `-0`/`-1`
 * если он есть. Возвращает null, если строка не является известной областью.
 */
export function normalizeArea(value: string): Area | null {
  const area = value.replace(/-0$|-1$/, '') as Area;
  return isKnownArea(area) ? area : null;
}

/**
 * Проверяет, является ли строка допустимой локацией (с суффиксом или без).
 */
export function isValidLocation(value: string): value is Location {
  const area = normalizeArea(value);
  if (!area) return false;
  return value === area || value === `${area}-0` || value === `${area}-1`;
}

/**
 * Проверяет, является ли строка известной областью (без учёта суффикса).
 */
function isKnownArea(value: string): value is Area {
  const known: Record<string, boolean> = {
    lcard: true,
    ccard: true,
    comcard: true,
    cucard: true,
    llist: true,
    clist: true,
    tlist: true,
    culist: true,
    settings: true,
    advanced_settings: true,
    digital_pipeline: true,
    whatsapp_modal: true,
    mobile_card: true,
    salesbot_designer: true,
    sms: true,
    amma: true,
    amoforms: true,
    lead_sources: true,
    card_sdk: true,
    catalogs: true,
    tline: true,
    tcalendar: true,
    everywhere: true,
  };
  return !!known[value];
}

/**
 * Результат вызова `self.system()` amoCRM.
 */
export interface System {
  version?: string;
  lang?: string;
  [key: string]: unknown;
}
