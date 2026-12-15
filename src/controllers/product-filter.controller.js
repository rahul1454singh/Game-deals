/**
 * @file src/controllers/product-filter.controller.js
 * @description Hook syncing sidebar filters, quick brand pills, and sort order with URL query parameters.
 * @layer Controller
 * @usedBy ProductListingPage, FilterSidebarView, SortDropdownView, BrandPillsView, and MobileFilterSheetView.
 */

import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PRICE_FILTER_RANGES } from '../constants/app-config.constant.js';
import { filterProducts, sortProducts } from '../models/product.model.js';

/**
 * Parses comma-separated query parameter values safely.
 * @param {URLSearchParams} searchParams - Current URL search params.
 * @param {string} key - Query param key.
 * @returns {string[]} Array of non-empty string values.
 */
function readArrayParam(searchParams, key) {
  const raw = searchParams.get(key);
  if (!raw) return [];
  return raw
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

/**
 * Manages URL-synchronized product filters, route scoping (brand/category), and sorting.
 * @param {Array<import('../models/product.model.js').Product>} products - Unfiltered catalog list.
 * @param {{ fixedCategorySlug?: string, fixedBrandSlug?: string }} [routeScope] - Route-locked category or brand slug.
 * @returns {object} Active filters, filtered/sorted products, and filter mutation actions.
 */
export function useProductFilterController(products, routeScope = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { fixedCategorySlug = '', fixedBrandSlug = '' } = routeScope;

  const filters = useMemo(() => {
    const urlCategories = readArrayParam(searchParams, 'category');
    const urlBrands = readArrayParam(searchParams, 'brand');

    return {
      categories: fixedCategorySlug ? [fixedCategorySlug] : urlCategories,
      brands: fixedBrandSlug ? [fixedBrandSlug] : urlBrands,
      priceRanges: readArrayParam(searchParams, 'price'),
      availability: readArrayParam(searchParams, 'availability'),
      query: searchParams.get('q') || '',
      sort: searchParams.get('sort') || 'newest',
    };
  }, [searchParams, fixedCategorySlug, fixedBrandSlug]);

  /**
   * Toggles a single value inside a comma-separated URL query param array.
   * @param {string} paramKey - Query key ('category' | 'brand' | 'price' | 'availability').
   * @param {string} value - Value to toggle.
   * @returns {void}
   */
  const toggleFilterValue = useCallback(
    (paramKey, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const current = readArrayParam(next, paramKey);
          const exists = current.includes(value);
          const updated = exists ? current.filter((v) => v !== value) : [...current, value];

          if (updated.length > 0) {
            next.set(paramKey, updated.join(','));
          } else {
            next.delete(paramKey);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  /**
   * Selects a single quick-brand pill (or clears brand filter if already exclusively active).
   * @param {string} brandSlug - Target brand slug or 'all'.
   * @returns {void}
   */
  const selectQuickBrand = useCallback(
    (brandSlug) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!brandSlug || brandSlug === 'all') {
            next.delete('brand');
          } else {
            const current = readArrayParam(next, 'brand');
            if (current.length === 1 && current[0] === brandSlug) {
              next.delete('brand');
            } else {
              next.set('brand', brandSlug);
            }
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  /**
   * Updates sort order in URL query params.
   * @param {'newest'|'price-asc'|'price-desc'} sortValue - Sort key.
   * @returns {void}
   */
  const setSort = useCallback(
    (sortValue) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!sortValue || sortValue === 'newest') {
            next.delete('sort');
          } else {
            next.set('sort', sortValue);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  /**
   * Clears all URL-based filter and search parameters.
   * @returns {void}
   */
  const clearFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  /**
   * Removes a single filter parameter key from the URL while preserving other parameters.
   * @param {string} paramKey - URL search param key to delete.
   * @returns {void}
   */
  const clearFilterKey = useCallback(
    (paramKey) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete(paramKey);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const filteredProducts = useMemo(() => {
    const matching = filterProducts(products, filters, PRICE_FILTER_RANGES);
    return sortProducts(matching, filters.sort);
  }, [products, filters]);

  const activeFilterCount = useMemo(() => {
    return (
      (fixedCategorySlug ? 0 : filters.categories.length) +
      (fixedBrandSlug ? 0 : filters.brands.length) +
      filters.priceRanges.length +
      filters.availability.length +
      (filters.query ? 1 : 0)
    );
  }, [filters, fixedCategorySlug, fixedBrandSlug]);

  return {
    filters,
    filteredProducts,
    activeFilterCount,
    toggleFilterValue,
    selectQuickBrand,
    setSort,
    clearFilters,
    clearFilterKey,
  };
}
