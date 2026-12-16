/**
 * @file src/controllers/compare.controller.test.js
 * @description Unit tests for CompareController same-category enforcement, difference filtering, and best-value highlighting.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import {
  buildCompareSpecRows,
  computeBestCompareMetrics,
  useCompareController,
} from './compare.controller.js';

describe('compare.controller', () => {
  beforeEach(() => {
    useCompareController.getState().clearCompare();
    useCompareController.getState().selectCategory('keyboard');
  });

  it('prevents adding a product from a different category via setSlotProduct', () => {
    const store = useCompareController.getState();
    const ok = store.setSlotProduct(0, 'prod-logitech-g304'); // mouse product while keyboard is selected
    expect(ok).toBe(false);
    expect(useCompareController.getState().selectedProductIds).toHaveLength(0);
  });

  it('allows comparing up to 3 products of the same category without duplicates', () => {
    const store = useCompareController.getState();
    expect(store.setSlotProduct(0, 'prod-ajazz-ak680-he')).toBe(true);
    expect(store.setSlotProduct(1, 'prod-ajazz-ak680-he')).toBe(false); // duplicate blocked
    expect(store.setSlotProduct(1, 'prod-ajazz-ak820-pro')).toBe(true);

    store.enableThirdSlot();
    expect(store.setSlotProduct(2, 'prod-aula-f75')).toBe(true);
    expect(useCompareController.getState().selectedProductIds).toHaveLength(3);
  });

  it('identifies lowest price, highest rating, and filters identical specs', () => {
    const sample = [
      { price: 6999, rating: 4.9, specs: { Layout: '75%', Battery: '4000mAh' } },
      { price: 6499, rating: 4.7, specs: { Layout: '75%', Battery: '5000mAh' } },
    ];

    expect(computeBestCompareMetrics(sample)).toEqual({
      lowestPrice: 6499,
      highestRating: 4.9,
    });

    expect(buildCompareSpecRows(sample, false)).toHaveLength(2);
    const diffOnly = buildCompareSpecRows(sample, true);
    expect(diffOnly).toHaveLength(1);
    expect(diffOnly[0].key).toBe('Battery');
  });
});
