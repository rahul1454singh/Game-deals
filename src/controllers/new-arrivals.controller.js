/**
 * @file src/controllers/new-arrivals.controller.js
 * @description Hook managing Home page New Arrivals category pills, pagination, debounced switching, stale request cancellation, and error retry.
 * @layer Controller
 * @usedBy NewArrivalsSection.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SERVICE_SIMULATION, UI_LIMITS } from '../constants/app-config.constant.js';
import { fetchNewArrivals, getCategoriesSync } from '../services/product.service.js';

const ARRIVAL_PILLS = [
  { slug: 'all', name: 'All gear' },
  { slug: 'keyboard', name: 'Keyboard' },
  { slug: 'mouse', name: 'Mouse' },
  { slug: 'monitor', name: 'Monitor' },
  { slug: 'headphones', name: 'Headphones' },
  { slug: 'mousepads', name: 'Mousepads' },
  { slug: 'controller', name: 'Controller' },
  { slug: 'earbuds', name: 'Earbuds' },
  { slug: 'power-bank', name: 'Power Bank' },
  { slug: 'microphone', name: 'Microphone' },
  { slug: 'racing-wheel', name: 'Racing Wheel' },
  { slug: 'studio-controller', name: 'Studio Deck' },
  { slug: 'accessories', name: 'Accessories' },
];

/**
 * Manages New Arrivals async fetching, debounced category changes, and pagination.
 * @returns {object} New arrivals state and interaction handlers.
 */
export function useNewArrivalsController() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const abortControllerRef = useRef(null);
  const debounceTimerRef = useRef(null);

  const loadArrivals = useCallback(async (categorySlug, { allowRandomFailure = true } = {}) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError('');

    try {
      const items = await fetchNewArrivals({
        categorySlug,
        signal: controller.signal,
        allowRandomFailure,
      });

      // Guard against stale async completion
      if (controller.signal.aborted) return;
      setProducts(items);
      setPageIndex(0);
      setIsLoading(false);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError('Arrivals could not load. Try again');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArrivals('all', { allowRandomFailure: false });
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [loadArrivals]);

  /**
   * Switches category tab with debounce and cancels any stale pending fetch.
   * @param {string} categorySlug - Category slug or 'all'.
   * @returns {void}
   */
  const selectCategory = useCallback(
    (categorySlug) => {
      setSelectedCategory(categorySlug);
      setIsLoading(true);
      setError('');

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      debounceTimerRef.current = setTimeout(() => {
        loadArrivals(categorySlug, { allowRandomFailure: false });
      }, SERVICE_SIMULATION.NEW_ARRIVALS_DEBOUNCE_MS);
    },
    [loadArrivals]
  );

  /**
   * Retries loading the currently selected New Arrivals category.
   * @returns {void}
   */
  const retry = useCallback(() => {
    loadArrivals(selectedCategory, { allowRandomFailure: false });
  }, [loadArrivals, selectedCategory]);

  const pageSize = UI_LIMITS.NEW_ARRIVALS_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));

  const visibleProducts = useMemo(() => {
    const start = pageIndex * pageSize;
    return products.slice(start, start + pageSize);
  }, [products, pageIndex, pageSize]);

  const nextPage = useCallback(() => {
    setPageIndex((prev) => (prev + 1 < totalPages ? prev + 1 : 0));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPageIndex((prev) => (prev - 1 >= 0 ? prev - 1 : totalPages - 1));
  }, [totalPages]);

  const categoryOptions = useMemo(() => {
    const known = getCategoriesSync();
    return ARRIVAL_PILLS.filter(
      (pill) => pill.slug === 'all' || known.some((c) => c.slug === pill.slug)
    );
  }, []);

  return {
    selectedCategory,
    categoryOptions,
    products,
    visibleProducts,
    totalProducts: products.length,
    pageIndex,
    totalPages,
    isLoading,
    error,
    selectCategory,
    nextPage,
    prevPage,
    retry,
  };
}
