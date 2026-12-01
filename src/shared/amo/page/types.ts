/**
 * Контракт страницы amoCRM (план §6.1, §4.1).
 *
 * Размещается в shared/amo/page, чтобы pages не зависели от app.
 * Адаптер оборачивает callback-API amoCRM в Promise, чтобы страница не
 * работала с load-callback напрямую.
 */

import type { Area, Location, System } from '../types/areas';

/**
 * Адаптер виджета — тонкая обёртка над runtime-объектами amoCRM
 * (self, AMOCRM, APP). Реализуется в app/amo/adapter.
 */
export interface WidgetAdapter {
  renderTemplate(href: string, params?: Record<string, unknown>): Promise<string>;
  renderString(template: string, params?: Record<string, unknown>): string;
  i18n(section: string): Record<string, string>;
  getSettings<T = Record<string, unknown>>(): T;
  system(): System;
  /** Отправка данных на сервер (обёртка над self.crm_post). */
  api: {
    crmPost(url: string, data: Record<string, unknown>): Promise<unknown>;
  };
}

/**
 * Контекст, передаваемый странице при монтировании.
 */
export interface PageContext {
  area: Area;
  location: Location;
  widget: WidgetAdapter;
  signal: AbortSignal;
}

/**
 * Полезная нагрузка колбэка выбора записей (contacts/leads/todo/customers.selected).
 */
export interface SelectionPayload {
  type: 'contact' | 'lead' | 'todo' | 'customer';
  selected: Array<{ id: number } & Record<string, unknown>>;
}

/**
 * Возможность страницы: обработка выбора записей.
 */
export interface SelectablePage {
  onSelected(payload: SelectionPayload): void | Promise<void>;
}

/**
 * Возможность страницы: сохранение.
 */
export interface SavablePage {
  onSave(): void | Promise<void>;
}
