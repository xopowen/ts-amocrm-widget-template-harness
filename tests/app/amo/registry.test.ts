import { describe, it, expect, vi } from 'vitest';
import { PageRegistry } from '../../../src/app/amo/registry';
import { BasePage } from '../../../src/shared/amo/page';

describe('PageRegistry', () => {
  it('register and select factory', () => {
    const registry = new PageRegistry();
    const factory = vi.fn(() => new BasePage());
    registry.register('lcard', factory);
    expect(registry.select('lcard')).toBe(factory);
    expect(registry.getCurrentArea()).toBe('lcard');
  });

  it('has returns true for registered area', () => {
    const registry = new PageRegistry();
    registry.register('settings', () => new BasePage());
    expect(registry.has('settings')).toBe(true);
    expect(registry.has('lcard')).toBe(false);
  });

  it('getAreas returns all registered areas', () => {
    const registry = new PageRegistry();
    registry.register('lcard', () => new BasePage());
    registry.register('settings', () => new BasePage());
    expect(registry.getAreas().sort()).toEqual(['lcard', 'settings']);
  });

  it('invokeOnSelected calls page method if present', () => {
    const registry = new PageRegistry();
    const onSelected = vi.fn();
    class TestPage extends BasePage {
      onSelected = onSelected;
    }
    const page = new TestPage();
    registry.invokeOnSelected(page, { type: 'lead', selected: [{ id: 1 }] });
    expect(onSelected).toHaveBeenCalledWith({ type: 'lead', selected: [{ id: 1 }] });
  });

  it('invokeOnSelected does nothing if page lacks onSelected', () => {
    const registry = new PageRegistry();
    const page = new BasePage();
    expect(() =>
      registry.invokeOnSelected(page, { type: 'lead', selected: [{ id: 1 }] }),
    ).not.toThrow();
  });

  it('invokeOnSave calls page method if present', () => {
    const registry = new PageRegistry();
    const onSave = vi.fn();
    class TestPage extends BasePage {
      onSave = onSave;
    }
    const page = new TestPage();
    registry.invokeOnSave(page);
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('invokeOnSave does nothing if page lacks onSave', () => {
    const registry = new PageRegistry();
    const page = new BasePage();
    expect(() => registry.invokeOnSave(page)).not.toThrow();
  });
});
