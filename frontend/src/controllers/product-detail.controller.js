/**
 * @file src/controllers/product-detail.controller.js
 * @description Hook fetching a single product detail, reviews, variant selection, stock-bounded quantity, and related carousels.
 * @layer Controller
 * @usedBy ProductDetailPage, ImageZoomGalleryView, PurchasePanelView, SpecsTableView, and ReviewListView.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { clampCartQuantity } from '../models/cart.model.js';
import { getEffectivePrice } from '../models/product.model.js';
import { summarizeReviews } from '../models/review.model.js';
import { fetchProductDetail, getProductsCatalogSync } from '../services/product.service.js';

/**
 * Manages product detail loading, selected variant, quantity stepper, and related products.
 * @param {string} slug - Product URL slug.
 * @param {string|null} [categorySlug] - Optional category route slug.
 * @param {string|null} [preferredVariantId] - Optional preselected variant ID (e.g., from `?variant=`).
 * @returns {object} Product detail state and UI interaction handlers.
 */
export function useProductDetailController(slug, categorySlug = null, preferredVariantId = null) {
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetail = useCallback(
    async (signal) => {
      setIsLoading(true);
      setError('');
      try {
        const result = await fetchProductDetail(slug, categorySlug, signal);
        if (signal?.aborted) return;

        setProduct(result.product);
        setReviews(result.reviews);
        const preferred = preferredVariantId
          ? result.product?.variants?.find((v) => v.id === preferredVariantId)
          : null;
        const firstInStock =
          preferred ||
          result.product?.variants?.find((v) => v.stock > 0) ||
          result.product?.variants?.[0] ||
          null;
        setSelectedVariantId(firstInStock?.id || '');
        setQuantity(1);
        setIsLoading(false);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err?.message || 'Failed to load product details.');
        setIsLoading(false);
      }
    },
    [slug, categorySlug, preferredVariantId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadDetail(controller.signal);
    return () => controller.abort();
  }, [loadDetail]);

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    return product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  }, [product, selectedVariantId]);

  const availableStock = selectedVariant
    ? Number(selectedVariant.stock)
    : Number(product?.stock ?? 0);

  const effectivePrice = useMemo(
    () => getEffectivePrice(product, selectedVariant),
    [product, selectedVariant]
  );

  const selectVariant = useCallback(
    (variantId) => {
      setSelectedVariantId(variantId);
      const nextVar = product?.variants?.find((v) => v.id === variantId);
      const maxStock = nextVar ? nextVar.stock : (product?.stock ?? 1);
      setQuantity((prev) => clampCartQuantity(prev, maxStock));
    },
    [product]
  );

  const updateQuantity = useCallback(
    (nextQty) => {
      setQuantity(clampCartQuantity(nextQty, availableStock));
    },
    [availableStock]
  );

  const reviewSummary = useMemo(() => summarizeReviews(reviews), [reviews]);

  const { keepExploring, moreToConsider } = useMemo(() => {
    if (!product) return { keepExploring: [], moreToConsider: [] };
    const catalog = getProductsCatalogSync();
    const sameCategory = catalog
      .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
      .slice(0, 6);
    const complementary = catalog
      .filter((p) => p.categorySlug !== product.categorySlug && p.stock > 0)
      .slice(0, 6);
    return {
      keepExploring: sameCategory,
      moreToConsider: complementary,
    };
  }, [product]);

  const retry = useCallback(() => loadDetail(undefined), [loadDetail]);

  return {
    product,
    reviews,
    reviewSummary,
    selectedVariant,
    availableStock,
    effectivePrice,
    quantity,
    keepExploring,
    moreToConsider,
    isLoading,
    error,
    selectVariant,
    updateQuantity,
    retry,
  };
}
