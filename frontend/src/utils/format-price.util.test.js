/**
 * @file src/utils/format-price.util.test.js
 * @description Unit tests for NPR price formatting and savings calculation utilities.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { calculateSavings, formatPrice } from './format-price.util.js';

describe('format-price.util', () => {
  it('formats standard NPR prices with grouping separators', () => {
    expect(formatPrice(6999)).toBe('NPR 6,999');
    expect(formatPrice(29499)).toBe('NPR 29,499');
    expect(formatPrice(100)).toBe('NPR 100');
  });

  it('handles zero, negative, and non-finite inputs safely', () => {
    expect(formatPrice(0)).toBe('NPR 0');
    expect(formatPrice(-500)).toBe('NPR 0');
    expect(formatPrice(Number.NaN)).toBe('NPR 0');
  });

  it('computes positive discount savings and returns 0 when not discounted', () => {
    expect(calculateSavings(6999, 7999)).toBe(1000);
    expect(calculateSavings(6999, 6999)).toBe(0);
    expect(calculateSavings(6999, null)).toBe(0);
    expect(calculateSavings(6999, 5000)).toBe(0);
  });
});
