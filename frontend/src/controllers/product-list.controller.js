/**
 * @file src/controllers/product-list.controller.js
 * @description Hook fetching full product catalog asynchronously with live backend/Admin sync, loading, error, and retry support.
 * @layer Controller
 * @usedBy ProductListingPage, HomePage, CategoriesPage, and BrandsPage.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  fetchAllProducts,
  getBrandsSync,
  getCategoriesSync,
  getProductsCatalogSync,
  subscribeCatalogUpdates,
} from '../services/product.service.js';

/**
 * Fetches catalog products with abort-safe cleanup, live Admin update subscriptions, and retry handling.
 * @returns {{
 *   products: Array<import('../models/product.model.js').Product>,
 *   categories: Array<import('../models/category.model.js').Category>,
 *   brands: Array<import('../models/category.model.js').Brand>,
 *   isLoading: boolean,
 *   error: string,
 *   retry: () => void
 * }} Product catalog state and retry action.
 */
export function useProductListController() {
  const [products, setProducts] = useState([]);
  const [, setCatalogTick] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async (signal) => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchAllProducts({ signal });
      if (signal?.aborted) return;
      setProducts(data);
      setIsLoading(false);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError(err?.message || 'Could not load products.');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal);
    const unsubscribe = subscribeCatalogUpdates(() => {
      setProducts(getProductsCatalogSync());
      setCatalogTick((t) => t + 1);
    });
    return () => {
      controller.abort();
      unsubscribe();
    };
  }, [loadProducts]);

  const retry = useCallback(() => {
    loadProducts(undefined);
  }, [loadProducts]);

  return {
    products,
    categories: getCategoriesSync(),
    brands: getBrandsSync(),
    isLoading,
    error,
    retry,
  };
}
