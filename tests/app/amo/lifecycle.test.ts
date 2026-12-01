import { describe, it, expect, vi } from 'vitest';
import { WidgetLifecycle } from '../../../src/app/amo/lifecycle';
import { BasePage } from '../../../src/shared/amo/page';

function createCtx(area = 'lcard', location = 'lcard-1') {
  const controller = new AbortController();
  const widget = {
    getSettings: () => ({}),
    system: () => ({}),
    i18n: () => ({}),
    renderTemplate: vi.fn().mockResolvedValue('<div></div>'),
    renderString: vi.fn().mockReturnValue('<div></div>'),
    api: { crmPost: vi.fn().mockResolvedValue({ ok: true }) },
  };
  return { area, location, widget, signal: controller.signal, controller };
}

describe('WidgetLifecycle', () => {
  it('render returns true and mounts page asynchronously', async () => {
    const onMount = vi.fn();
    class TestPage extends BasePage {
      protected onMount() {
        onMount();
        return Promise.resolve();
      }
    }
    const lifecycle = new WidgetLifecycle();
    const ctx = createCtx();
    const result = lifecycle.render('lcard', () => new TestPage(), ctx as any);
    expect(result).toBe(true);
    // Mount happens in microtask
    await Promise.resolve();
    expect(onMount).toHaveBeenCalledTimes(1);
  });

  it('init returns true', () => {
    const lifecycle = new WidgetLifecycle();
    expect(lifecycle.init()).toBe(true);
  });

  it('bind_actions returns true', () => {
    const lifecycle = new WidgetLifecycle();
    expect(lifecycle.bindActions()).toBe(true);
  });

  it('destroy returns true and unmounts current page', async () => {
    const onUnmount = vi.fn();
    class TestPage extends BasePage {
      protected onUnmount() {
        onUnmount();
      }
    }
    const lifecycle = new WidgetLifecycle();
    const ctx = createCtx();
    lifecycle.render('lcard', () => new TestPage(), ctx as any);
    await Promise.resolve();
    expect(lifecycle.destroy()).toBe(true);
    expect(onUnmount).toHaveBeenCalledTimes(1);
    expect(lifecycle.getCurrentPage()).toBeNull();
  });

  it('render unmounts previous page before mounting new', async () => {
    const onUnmount1 = vi.fn();
    const onMount2 = vi.fn();
    class Page1 extends BasePage {
      protected onUnmount() {
        onUnmount1();
      }
    }
    class Page2 extends BasePage {
      protected onMount() {
        onMount2();
        return Promise.resolve();
      }
    }
    const lifecycle = new WidgetLifecycle();
    const ctx = createCtx();
    lifecycle.render('lcard', () => new Page1(), ctx as any);
    await Promise.resolve();
    lifecycle.render('llist', () => new Page2(), ctx as any);
    expect(onUnmount1).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(onMount2).toHaveBeenCalledTimes(1);
  });

  it('init_once blocks repeated render for the same area', async () => {
    const onMount = vi.fn();
    class TestPage extends BasePage {
      protected onMount() {
        onMount();
        return Promise.resolve();
      }
    }
    const lifecycle = new WidgetLifecycle();
    lifecycle.setInitOnce(true);
    const ctx = createCtx();
    lifecycle.render('lcard', () => new TestPage(), ctx as any);
    lifecycle.render('lcard', () => new TestPage(), ctx as any);
    await Promise.resolve();
    expect(onMount).toHaveBeenCalledTimes(1);
  });

  it('init_once allows render for different areas', async () => {
    const onMount1 = vi.fn();
    const onMount2 = vi.fn();
    class Page1 extends BasePage {
      protected onMount() {
        onMount1();
        return Promise.resolve();
      }
    }
    class Page2 extends BasePage {
      protected onMount() {
        onMount2();
        return Promise.resolve();
      }
    }
    const lifecycle = new WidgetLifecycle();
    lifecycle.setInitOnce(true);
    const ctx = createCtx();
    lifecycle.render('lcard', () => new Page1(), ctx as any);
    lifecycle.render('llist', () => new Page2(), ctx as any);
    await Promise.resolve();
    expect(onMount1).toHaveBeenCalledTimes(1);
    expect(onMount2).toHaveBeenCalledTimes(1);
  });
});
