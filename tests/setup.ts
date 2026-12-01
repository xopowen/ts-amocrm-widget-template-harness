/**
 * Тестовый setup: мокирует глобальные объекты amoCRM (self, AMOCRM, APP),
 * которых нет в Node.js, чтобы можно было тестировать модули виджета.
 */

// amoCRM提供的全局 self 对象
const mockI18n = new Map<string, Record<string, string>>();
mockI18n.set('widget', {
  name: 'Demo Widget',
  description: 'Демонстрационный виджет amoCRM',
  short_description: 'Demo widget',
});
mockI18n.set('greeting', { message: 'Hello, {name}!' });
mockI18n.set('button', { send: 'Отправить', reset: 'Сбросить' });

const mockSettings = { widget_code: 'demo-widget', locale: 'ru' };

globalThis.self = {
  params: { path: '/widgets/demo-widget', widget_code: 'demo-widget', locale: 'ru' },
  langs: {},
  i18n(section: string): Record<string, string> {
    const val = mockI18n.get(section);
    return val || {};
  },
  render_template(template: string, params?: Record<string, unknown>): string {
    return `rendered:${template}`;
  },
  render(
    params:
      | { ref: string }
      | { href: string; base_path?: string; load?: (html: string) => void },
    load: (html: string) => void,
    error: (err: unknown) => void,
  ): void {
    if ('href' in params) {
      load(`rendered:${params.href}`);
    } else if ('ref' in params) {
      load(`rendered:ref:${params.ref}`);
    } else {
      error(new Error('unknown render params'));
    }
  },
  get_settings(): Record<string, unknown> {
    return mockSettings;
  },
  system(): Record<string, unknown> {
    return { version: '1.0', lang: 'ru' };
  },
  crm_post(url: string, data: Record<string, unknown>): Promise<unknown> {
    return Promise.resolve({ ok: true, url, data });
  },
} as unknown as typeof globalThis.self;

globalThis.AMOCRM = {
  constant(name: string): unknown {
    return undefined;
  },
};

globalThis.APP = {
  data: {},
  getWidgetsArea(): string {
    return 'lcard-1';
  },
  constant(name: string, value?: unknown): unknown {
    return value;
  },
};

Object.defineProperty(globalThis, 'process', {
  value: { env: { NODE_ENV: 'test' } },
  configurable: true,
});
