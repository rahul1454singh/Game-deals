/**
 * @file src/services/product.service.js
 * @description Async mock catalog service reading local JSON data with simulated 300-600ms latency, abort support, and controllable error simulation.
 * @layer Service
 * @usedBy ProductListController, ProductDetailController, NewArrivalsController, SearchController, CompareController, and CheckoutController.
 */

import { SERVICE_SIMULATION } from '../constants/app-config.constant.js';
import brandsData from '../data/brands.data.json';
import categoriesData from '../data/categories.data.json';
import districtsData from '../data/districts.data.json';
import faqsData from '../data/faqs.data.json';
import productsData from '../data/products.data.json';
import reviewsData from '../data/reviews.data.json';

let forceNextFailure = false;
let hasSimulatedRandomFailure = false;

/**
 * Enables a one-shot simulated network error on the next async product fetch.
 * @returns {void}
 */
export function triggerNextProductServiceFailure() {
  forceNextFailure = true;
}

/**
 * Computes a random simulated network latency within [300ms, 600ms].
 * @returns {number} Delay in milliseconds.
 */
function getRandomLatencyMs() {
  const { MIN_LATENCY_MS, MAX_LATENCY_MS } = SERVICE_SIMULATION;
  return Math.floor(MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS + 1));
}

/**
 * Waits for simulated network latency while respecting AbortSignal and failure simulation.
 * @param {object} [options] - Simulation options.
 * @param {AbortSignal} [options.signal] - Optional AbortSignal for canceling stale requests.
 * @param {boolean} [options.allowRandomFailure=false] - Whether a single random/URL-triggered failure may occur.
 * @returns {Promise<void>} Resolves after latency or rejects on abort/simulated failure.
 */
function simulateNetwork({ signal, allowRandomFailure = false } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    const delayMs = getRandomLatencyMs();
    const timer = setTimeout(() => {
      if (signal?.aborted) {
        reject(new DOMException('Request aborted', 'AbortError'));
        return;
      }

      const urlWantsError =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('simulateError') === '1';

      if (forceNextFailure || (allowRandomFailure && urlWantsError && !hasSimulatedRandomFailure)) {
        forceNextFailure = false;
        hasSimulatedRandomFailure = true;
        reject(new Error('Simulated network failure while reaching catalog service.'));
        return;
      }

      // Allow at most one random simulated failure (5% chance) when opted in so Retry always works
      if (allowRandomFailure && !hasSimulatedRandomFailure && Math.random() < 0.05) {
        hasSimulatedRandomFailure = true;
        reject(new Error('Simulated transient error while loading arrivals.'));
        return;
      }

      resolve();
    }, delayMs);

    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(timer);
          reject(new DOMException('Request aborted', 'AbortError'));
        },
        { once: true }
      );
    }
  });
}

/**
 * Fetches all catalog products asynchronously.
 * @param {{ signal?: AbortSignal, allowRandomFailure?: boolean }} [options] - Request options.
 * @returns {Promise<Array<import('../models/product.model.js').Product>>} List of products.
 */
export async function fetchAllProducts(options = {}) {
  await simulateNetwork(options);
  return productsData;
}

/**
 * Fetches New Arrivals filtered optionally by category slug.
 * @param {{ categorySlug?: string, signal?: AbortSignal, allowRandomFailure?: boolean }} [options] - Query options.
 * @returns {Promise<Array<import('../models/product.model.js').Product>>} Matching new arrivals.
 */
export async function fetchNewArrivals({
  categorySlug = 'all',
  signal,
  allowRandomFailure = true,
} = {}) {
  await simulateNetwork({ signal, allowRandomFailure });
  const arrivals = productsData.filter((p) => p.isNew);
  if (!categorySlug || categorySlug === 'all') {
    return arrivals;
  }
  return arrivals.filter((p) => p.categorySlug === categorySlug);
}

/**
 * Fetches discounted Overclocked Offers products.
 * @param {{ signal?: AbortSignal }} [options] - Request options.
 * @returns {Promise<Array<import('../models/product.model.js').Product>>} Discounted products.
 */
export async function fetchDiscountedOffers(options = {}) {
  await simulateNetwork(options);
  return productsData.filter((p) => Boolean(p.isDeal) || Number(p.oldPrice) > Number(p.price));
}

/**
 * Fetches a single product by slug (and optional categorySlug) along with its reviews.
 * @param {string} slug - Product slug.
 * @param {string|null} [categorySlug] - Optional category slug validation.
 * @param {AbortSignal} [signal] - Optional AbortSignal.
 * @returns {Promise<{ product: import('../models/product.model.js').Product|null, reviews: Array<import('../models/review.model.js').ProductReview> }>} Product and reviews payload.
 */
export async function fetchProductDetail(slug, categorySlug = null, signal) {
  await simulateNetwork({ signal });
  const product =
    productsData.find(
      (item) => item.slug === slug && (!categorySlug || item.categorySlug === categorySlug)
    ) ||
    productsData.find((item) => item.slug === slug) ||
    null;

  if (!product) {
    return { product: null, reviews: [] };
  }

  const reviews = reviewsData.filter((rev) => rev.productId === product.id);
  return { product, reviews };
}

/**
 * Returns the static 20-category list synchronously or asynchronously.
 * @returns {Array<import('../models/category.model.js').Category>} All 20 categories.
 */
export function getCategoriesSync() {
  return categoriesData;
}

/**
 * Returns all brands synchronously.
 * @returns {Array<import('../models/category.model.js').Brand>} Brand metadata list.
 */
export function getBrandsSync() {
  return brandsData;
}

/**
 * Returns all 77 districts of Nepal.
 * @returns {string[]} Sorted list of 77 Nepal districts.
 */
export function getDistrictsSync() {
  return districtsData;
}

/**
 * Returns the 4 store FAQ items.
 * @returns {Array<{ id: string, question: string, answer: string }>} FAQ entries.
 */
export function getFaqsSync() {
  return faqsData;
}

/**
 * Returns all catalog products synchronously for instant client-side search modal filtering.
 * @returns {Array<import('../models/product.model.js').Product>} Full product list.
 */
export function getProductsCatalogSync() {
  return productsData;
}
