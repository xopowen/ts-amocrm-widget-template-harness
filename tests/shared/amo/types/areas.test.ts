import { describe, it, expect } from 'vitest';
import {
  normalizeArea,
  isValidLocation,
  type Area,
} from '../../../../src/shared/amo/types/areas';

describe('normalizeArea', () => {
  it.each([
    ['lcard', 'lcard'],
    ['lcard-0', 'lcard'],
    ['lcard-1', 'lcard'],
    ['llist-0', 'llist'],
    ['settings-1', 'settings'],
    ['salesbot_designer', 'salesbot_designer'],
    ['unknown-area', null],
    ['', null],
  ])('%s → %o', (input, expected) => {
    expect(normalizeArea(input)).toBe(expected);
  });
});

describe('isValidLocation', () => {
  it.each([
    ['lcard', true],
    ['lcard-0', true],
    ['lcard-1', true],
    ['salesbot_designer', true],
    ['everywhere', true],
    ['unknown-area', false],
    ['lcard-2', false],
    ['', false],
  ])('%s → %s', (input, expected) => {
    expect(isValidLocation(input)).toBe(expected);
  });
});
