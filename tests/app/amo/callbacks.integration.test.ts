import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  render,
  init,
  bind_actions,
  destroy,
  onSave,
  onSelected,
  onSalesbotDesignerSave,
  registerPage,
  setInitOnce,
} from '../../../src/app/amo/callbacks';
import { BasePage } from '../../../src/shared/amo/page';

describe('callbacks integration', () => {
  beforeEach(() => {
    // Сбросить состояние lifecycle между тестами
    destroy();
    setInitOnce(false);
  });

  it('init and bind_actions return true', () => {
    expect(init()).toBe(true);
    expect(bind_actions()).toBe(true);
  });

  it('destroy returns true', () => {
    expect(destroy()).toBe(true);
  });

  it('render returns true even without registered page', () => {
    expect(render('lcard', 'lcard-1')).toBe(true);
  });

  it('render normalizes area and validates location', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(render('unknown-area', 'lcard-1')).toBe(true);
    expect(warn).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringContaining('Unknown area'),
    );
    warn.mockRestore();
  });

  it('render mounts registered page', async () => {
    const onMount = vi.fn();
    class TestPage extends BasePage {
      protected onMount() {
        onMount();
        return Promise.resolve();
      }
    }
    registerPage('settings', () => new TestPage());
    render('settings', 'settings-0');
    await Promise.resolve();
    expect(onMount).toHaveBeenCalledTimes(1);
  });

  it('setInitOnce blocks repeated render for same area', async () => {
    const onMount = vi.fn();
    class TestPage extends BasePage {
      protected onMount() {
        onMount();
        return Promise.resolve();
      }
    }
    setInitOnce(true);
    registerPage('lcard', () => new TestPage());
    render('lcard', 'lcard-1');
    render('lcard', 'lcard-1');
    await Promise.resolve();
    expect(onMount).toHaveBeenCalledTimes(1);
  });

  it('onSave invokes SavablePage.onSave', async () => {
    const onSaveFn = vi.fn();
    class TestPage extends BasePage {
      onSave = onSaveFn;
    }
    registerPage('settings', () => new TestPage());
    render('settings', 'settings-0');
    await Promise.resolve();
    onSave();
    expect(onSaveFn).toHaveBeenCalledTimes(1);
  });

  it('onSelected invokes SelectablePage.onSelected', async () => {
    const onSelectedFn = vi.fn();
    class TestPage extends BasePage {
      onSelected = onSelectedFn;
    }
    registerPage('llist', () => new TestPage());
    render('llist', 'llist-0');
    await Promise.resolve();
    onSelected('lead', [{ id: 1 }, { id: 2 }]);
    expect(onSelectedFn).toHaveBeenCalledWith({
      type: 'lead',
      selected: [{ id: 1 }, { id: 2 }],
    });
  });

  it('onSalesbotDesignerSave calls api without throwing', async () => {
    await expect(
      Promise.resolve(onSalesbotDesignerSave('handler_1', { foo: 'bar' })),
    ).resolves.toBeUndefined();
  });
});
