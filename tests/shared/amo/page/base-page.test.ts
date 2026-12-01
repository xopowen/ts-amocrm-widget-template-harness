import { describe, it, expect, vi, afterEach } from 'vitest';
import { BasePage } from '../../../../src/shared/amo/page';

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

describe('BasePage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mount sets mounted flag and calls onMount', () => {
    const onMount = vi.fn();
    class TestPage extends BasePage {
      protected onMount() {
        onMount();
      }
    }
    const page = new TestPage();
    const ctx = createCtx();
    page.mount(ctx as any);
    expect(onMount).toHaveBeenCalledTimes(1);
  });

  it('mount twice does not call onMount again', () => {
    const onMount = vi.fn();
    class TestPage extends BasePage {
      protected onMount() {
        onMount();
      }
    }
    const page = new TestPage();
    const ctx = createCtx();
    page.mount(ctx as any);
    page.mount(ctx as any);
    expect(onMount).toHaveBeenCalledTimes(1);
  });

  it('unmount calls onUnmount and disposers', () => {
    const onUnmount = vi.fn();
    const dispose = vi.fn();
    class TestPage extends BasePage {
      protected onUnmount() {
        onUnmount();
      }
    }
    const page = new TestPage();
    const ctx = createCtx();
    page.mount(ctx as any);
    page.dispose(dispose);
    page.unmount();
    expect(onUnmount).toHaveBeenCalledTimes(1);
    expect(dispose).toHaveBeenCalledTimes(1);
  });

  it('on registers event listener and removes it on unmount', () => {
    const el = document.createElement('button');
    const handler = vi.fn();
    const addSpy = vi.spyOn(el, 'addEventListener');
    const removeSpy = vi.spyOn(el, 'removeEventListener');
    class TestPage extends BasePage {
      protected onMount() {
        this.on(el, 'click', handler);
      }
    }
    const page = new TestPage();
    const ctx = createCtx();
    page.mount(ctx as any);
    el.click();
    expect(handler).toHaveBeenCalledTimes(1);
    page.unmount();
    expect(removeSpy).toHaveBeenCalledWith('click', handler);
  });

  it('abort signal triggers unmount', () => {
    const onUnmount = vi.fn();
    class TestPage extends BasePage {
      protected onUnmount() {
        onUnmount();
      }
    }
    const page = new TestPage();
    const ctx = createCtx();
    page.mount(ctx as any);
    ctx.controller.abort();
    expect(onUnmount).toHaveBeenCalledTimes(1);
  });
});
