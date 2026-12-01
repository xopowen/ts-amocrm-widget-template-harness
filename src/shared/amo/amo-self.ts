/**
 * Типизированный доступ к глобальному объекту amoCRM `self`.
 *
 * `self` уже объявлен в lib.dom как Window & typeof globalThis, поэтому
 * здесь мы приводим его к ожидаемой форме amoCRM. Декларация сигнатур
 * amoCRM требует верификации (этап 5 plans).
 */

import type { AmoCRM } from './types/global';

/**
 * Cast `self` to the amoCRM runtime shape.
 */
export const amoSelf: {
  params: AmoCRM.Params;
  langs: AmoCRM.Langs;
  i18n(section: string): Record<string, string>;
  render_template(template: string, params?: Record<string, unknown>): string;
  render(
    params:
      | { ref: string }
      | { href: string; base_path?: string; load?: (html: string) => void },
    load: (html: string) => void,
    error: (err: unknown) => void,
  ): void;
  get_settings?(): Record<string, unknown>;
  system?(): Record<string, unknown>;
  set_lang?(langs: Record<string, unknown>): void;
  crm_post?(url: string, data: Record<string, unknown>): Promise<unknown>;
} = self as unknown as {
  params: AmoCRM.Params;
  langs: AmoCRM.Langs;
  i18n(section: string): Record<string, string>;
  render_template(template: string, params?: Record<string, unknown>): string;
  render(
    params:
      | { ref: string }
      | { href: string; base_path?: string; load?: (html: string) => void },
    load: (html: string) => void,
    error: (err: unknown) => void,
  ): void;
  get_settings?(): Record<string, unknown>;
  system?(): Record<string, unknown>;
  set_lang?(langs: Record<string, unknown>): void;
  crm_post?(url: string, data: Record<string, unknown>): Promise<unknown>;
};
