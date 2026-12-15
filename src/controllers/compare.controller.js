/**
 * @file src/controllers/compare.controller.js
 * @description Zustand store for side-by-side comparison of 2-3 products within the same category, including difference filtering and best-value detection.
 * @layer Controller
 * @usedBy ComparePage.
 */

import { create } from 'zustand';
import { UI_LIMITS } from '../constants/app-config.constant.js';
import { getCategoriesSync, getProductsCatalogSync } from '../services/product.service.js';

/**
 * Computes which compared product indices hold the best value for price, rating, or stock.
 * @param {Array<import('../models/product.model.js').Product>} products - Compared product array.
 * @returns {{ lowestPrice: number|null, highestRating: number|null }} Best metric targets.
 */
export function computeBestCompareMetrics(products) {
  if (!products.length) {
    return { lowestPrice: null, highestRating: null };
  }
  const lowestPrice = Math.min(...products.map((p) => p.price));
  const highestRating = Math.max(...products.map((p) => p.rating));
  return { lowestPrice, highestRating };
}

/**
 * Extracts unified specification rows for compared products, optionally hiding identical rows.
 * @param {Array<import('../models/product.model.js').Product>} products - Selected products.
 * @param {boolean} onlyDifferences - Whether to hide rows where all compared products match.
 * @returns {Array<{ key: string, values: string[], allSame: boolean }>} Formatted comparison spec rows.
 */
export function buildCompareSpecRows(products, onlyDifferences = false) {
  const allSpecKeys = Array.from(
    new Set(products.flatMap((product) => Object.keys(product.specs || {})))
  );

  const rows = allSpecKeys.map((key) => {
    const values = products.map((product) => product.specs?.[key] || '—');
    const nonEmpty = values.filter((v) => v !== '—');
    const allSame = nonEmpty.length > 1 && new Set(values).size === 1;
    return { key, values, allSame };
  });

  if (onlyDifferences) {
    return rows.filter((row) => !row.allSame);
  }
  return rows;
}

export const useCompareController = create((set, get) => ({
  selectedCategorySlug: 'keyboard',
  selectedProductIds: [],
  slotCount: UI_LIMITS.COMPARE_MIN_PRODUCTS,
  onlyDifferences: false,

  /**
   * Switches active comparison category and resets selected products to maintain same-category rule.
   * @param {string} categorySlug - Target category slug.
   * @returns {void}
   */
  selectCategory: (categorySlug) =>
    set({
      selectedCategorySlug: categorySlug,
      selectedProductIds: [],
      slotCount: UI_LIMITS.COMPARE_MIN_PRODUCTS,
    }),

  /**
   * Assigns a product ID into a specific comparison slot (0..2), enforcing same-category constraint.
   * @param {number} slotIndex - Target slot index.
   * @param {string} productId - Product ID to place in the slot, or '' to clear.
   * @returns {boolean} True when assignment succeeded.
   */
  setSlotProduct: (slotIndex, productId) => {
    const { selectedCategorySlug, selectedProductIds } = get();
    const catalog = getProductsCatalogSync();

    if (!productId) {
      const next = [...selectedProductIds];
      next[slotIndex] = '';
      set({ selectedProductIds: next.filter(Boolean) });
      return true;
    }

    const candidate = catalog.find((p) => p.id === productId);
    if (!candidate || candidate.categorySlug !== selectedCategorySlug) {
      return false;
    }

    // Prevent duplicating the same product in multiple slots
    if (selectedProductIds.some((id, idx) => id === productId && idx !== slotIndex)) {
      return false;
    }

    const next = [...selectedProductIds];
    next[slotIndex] = productId;
    set({ selectedProductIds: next });
    return true;
  },

  /**
   * Adds a product directly to the comparison queue, switching category if needed.
   * @param {import('../models/product.model.js').Product} product - Product to compare.
   * @returns {void}
   */
  addProductToCompare: (product) => {
    if (!product) return;
    const { selectedCategorySlug, selectedProductIds } = get();

    if (selectedCategorySlug !== product.categorySlug) {
      set({
        selectedCategorySlug: product.categorySlug,
        selectedProductIds: [product.id],
        slotCount: UI_LIMITS.COMPARE_MIN_PRODUCTS,
      });
      return;
    }

    if (selectedProductIds.includes(product.id)) return;
    if (selectedProductIds.length >= UI_LIMITS.COMPARE_MAX_PRODUCTS) return;

    const nextIds = [...selectedProductIds, product.id];
    set({
      selectedProductIds: nextIds,
      slotCount: Math.max(UI_LIMITS.COMPARE_MIN_PRODUCTS, nextIds.length),
    });
  },

  /**
   * Expands comparison slots from 2 to 3.
   * @returns {void}
   */
  enableThirdSlot: () => set({ slotCount: UI_LIMITS.COMPARE_MAX_PRODUCTS }),

  /**
   * Toggles the "Only differences" specification filter.
   * @returns {void}
   */
  toggleOnlyDifferences: () => set((state) => ({ onlyDifferences: !state.onlyDifferences })),

  /**
   * Clears all selected comparison products.
   * @returns {void}
   */
  clearCompare: () =>
    set({
      selectedProductIds: [],
      slotCount: UI_LIMITS.COMPARE_MIN_PRODUCTS,
      onlyDifferences: false,
    }),

  /**
   * Returns categories that have at least 2 products available to compare.
   * @returns {Array<import('../models/category.model.js').Category>} Comparable categories.
   */
  getComparableCategories: () => {
    const catalog = getProductsCatalogSync();
    return getCategoriesSync().filter(
      (cat) => catalog.filter((p) => p.categorySlug === cat.slug).length >= 2
    );
  },

  /**
   * Returns all catalog products belonging to the currently selected category.
   * @returns {Array<import('../models/product.model.js').Product>} Category products.
   */
  getAvailableProducts: () => {
    const catalog = getProductsCatalogSync();
    const slug = get().selectedCategorySlug;
    return catalog.filter((p) => p.categorySlug === slug);
  },
}));
