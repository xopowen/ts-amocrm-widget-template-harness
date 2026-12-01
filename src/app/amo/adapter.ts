/**
 * Адаптер к документированному API amoCRM (план §4.1).
 *
 * Оборачивает callback-API (self.render, self.render_template, self.i18n,
 * self.system) в Promise, чтобы страницы не работали с load-callback
 * напрямую. Живёт в app, так как обращается к self/AMOCRM.
 */

import type { WidgetAdapter, System } from '../../shared/amo/page';
import { logger } from '../../shared/logger';
import { amoSelf } from '../../shared/amo/amo-self';

/**
 * Параметры рендера шаблона amoCRM (план §9).
 * - { ref: '/tmpl/controls/<name>.twig' } — системный шаблон;
 * - { href: 'templates/<name>.twig', base_path, load } — собственный шаблон.
 */
type TemplateParams =
  | { ref: string }
  | { href: string; base_path?: string; load?: (html: string) => void };

export class AmoWidgetAdapter implements WidgetAdapter {
  renderTemplate(href: string, params?: Record<string, unknown>): Promise<string> {
    const base_path = (params && params.base_path) || amoSelf.params?.path;
    const load = (params && params.load) || (() => {});

    return new Promise((resolve, reject) => {
      amoSelf.render(
        { href, base_path, load } as unknown as TemplateParams,
        (html: string) => resolve(html),
        (error: unknown) => {
          logger.error('renderTemplate failed', { href, error });
          reject(error);
        },
      );
    });
  }

  renderString(template: string, params?: Record<string, unknown>): string {
    return amoSelf.render_template(template, params || {});
  }

  i18n(section: string): Record<string, string> {
    return amoSelf.i18n?.(section) || {};
  }

  getSettings<T = Record<string, unknown>>(): T {
    return amoSelf.get_settings?.() as T;
  }

  system(): System {
    return amoSelf.system?.() || {};
  }

  api = {
    crmPost(url: string, data: Record<string, unknown>): Promise<unknown> {
      return new Promise((resolve, reject) => {
        if (typeof amoSelf.crm_post !== 'function') {
          reject(new Error('self.crm_post is not available'));
          return;
        }
        amoSelf.crm_post(url, data).then(resolve).catch(reject);
      });
    },
  };
}
