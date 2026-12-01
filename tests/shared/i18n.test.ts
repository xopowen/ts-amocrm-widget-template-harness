import { describe, it, expect, vi } from 'vitest';
import { t, diffLocaleKeys } from '../../src/shared/i18n';

vi.stubGlobal('self', {
  i18n(section: string): Record<string, string> {
    if (section === 'widget') {
      return { name: 'Demo Widget', description: 'Описание' };
    }
    if (section === 'greeting') {
      return 'Hello, {name}!';
    }
    return {};
  },
});

describe('t', () => {
  it('returns existing key', () => {
    expect(t('widget', 'name')).toBe('Demo Widget');
  });

  it('returns key when missing', () => {
    expect(t('widget', 'nonexistent')).toBe('nonexistent');
  });

  it('returns string for greeting section', () => {
    expect(t('greeting', 'message')).toBe('Hello, {name}!');
  });
});

describe('diffLocaleKeys', () => {
  it('returns missing keys', () => {
    const source = { a: '1', b: { c: '2', d: '3' } };
    const target = { a: '1', b: { c: '2' } };
    expect(diffLocaleKeys(source, target)).toEqual(['d']);
  });

  it('returns empty when all keys present', () => {
    const source = { a: '1', b: { c: '2' } };
    const target = { a: '1', b: { c: '2' } };
    expect(diffLocaleKeys(source, target)).toEqual([]);
  });
});
