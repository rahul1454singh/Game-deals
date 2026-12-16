/**
 * @file src/models/product.model.js
 * @description Product domain entity @typedef definitions and pure business helpers (stock, discount, filtering, sorting).
 * @layer Model
 * @usedBy ProductService, ProductListController, ProductFilterController, NewArrivalsController, CompareController, and Product Views.
 */

import { calculateSavings } from '../utils/format-price.util.js';

/**
 * @typedef {object} ProductVariant
 * @property {string} id - Unique variant identifier.
 * @property {string} label - Display label (e.g., "Obsidian Black / Linear").
 * @property {string} [colorHex] - Optional swatch color hex.
 * @property {number} stock - Available stock count for this variant.
 * @property {number} [priceDelta] - Optional price offset in NPR.
 */

/**
 * @typedef {object} Product
 * @property {string} id - Unique product identifier.
 * @property {string} slug - URL-friendly slug.
 * @property {string} sku - Store SKU code.
 * @property {string} name - Full product title.
 * @property {string} brand - Brand display name.
 * @property {string} brandSlug - URL-friendly brand slug.
 * @property {string} category - Category display name.
 * @property {string} categorySlug - URL-friendly category slug.
 * @property {number} price - Selling price in NPR.
 * @property {number|null} oldPrice - Original price before discount, or null.
 * @property {Record<string, string>} specs - Key-value technical specifications.
 * @property {string[]} keyFeatures - Bullet highlights for product detail view.
 * @property {string} description - Marketing & technical summary.
 * @property {string} highlightTitle - Feature spotlight heading (e.g., "Designed for low-latency play").
 * @property {string} highlightBody - Feature spotlight copy.
 * @property {ProductVariant[]} variants - Available product variants.
 * @property {number} stock - Total aggregate stock count.
 * @property {boolean} isNew - Whether featured in New Arrivals.
 * @property {boolean} [isTopGear] - Whether featured in Top Gear showcase.
 * @property {number} rating - Average rating (0 to 5).
 * @property {number} reviewCount - Total review count.
 * @property {string} visualTheme - Palette key for generated SVG/gradient artwork.
 * @property {string} [image] - Optional primary product photo URL/path for real-image cards.
 * @property {string[]} [images] - Optional gallery photo URLs/paths for product detail views.
 * @property {'contain'|'cover'} [imageFit] - Optional image fit mode ('contain' keeps the entire device visible).
 * @property {string} createdAt - ISO date string for newest sort ordering.
 */

/**
 * Checks whether a product (or variant) is currently in stock.
 * @param {Product} product - Product entity.
 * @param {ProductVariant|null} [variant] - Optional selected variant.
 * @returns {boolean} True when stock is greater than zero.
 */
export function isProductInStock(product, variant = null) {
  if (!product) return false;
  if (variant) return Number(variant.stock) > 0;
  return Number(product.stock) > 0;
}

/**
 * Computes effective NPR price for a product and optional variant.
 * @param {Product} product - Product entity.
 * @param {ProductVariant|null} [variant] - Selected variant.
 * @returns {number} Final unit price in NPR.
 */
export function getEffectivePrice(product, variant = null) {
  const base = Number(product?.price ?? 0);
  const delta = Number(variant?.priceDelta ?? 0);
  return Math.max(0, base + delta);
}

/**
 * Returns NPR savings if the product is discounted.
 * @param {Product} product - Product entity.
 * @returns {number} Discount amount in NPR or 0.
 */
export function getProductSavings(product) {
  return calculateSavings(product?.price, product?.oldPrice);
}

/**
 * Resolves the primary real product photo URL when available (preferring selected variant image).
 * @param {Partial<Product>|null|undefined} product - Product entity or cart line item.
 * @param {ProductVariant|null|undefined} [variant=null] - Optional active color/edition variant.
 * @returns {string} Primary image URL/path or empty string for SVG fallback.
 */
export function getProductImage(product, variant = null) {
  if (!product) return '';
  if (typeof variant?.image === 'string' && variant.image.trim()) {
    return variant.image.trim();
  }
  if (typeof product.image === 'string' && product.image.trim()) {
    return product.image.trim();
  }
  if (Array.isArray(product.images)) {
    const firstValid = product.images.find((src) => typeof src === 'string' && src.trim());
    if (firstValid) return firstValid.trim();
  }
  return '';
}

/**
 * Resolves all valid real gallery photo URLs for a product, prioritizing active variant photos.
 * @param {Partial<Product>|null|undefined} product - Product entity.
 * @param {ProductVariant|null|undefined} [variant=null] - Optional active color/edition variant.
 * @returns {string[]} List of unique non-empty image URLs/paths.
 */
export function getProductGalleryImages(product, variant = null) {
  if (!product) return [];
  const seen = new Set();
  const ordered = [];
  const push = (src) => {
    if (typeof src !== 'string') return;
    const clean = src.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    ordered.push(clean);
  };

  const hasVariantGallery =
    Array.isArray(variant?.images) && variant.images.some((s) => typeof s === 'string' && s.trim());
  const hasVariantImages =
    variant && ((typeof variant.image === 'string' && variant.image.trim()) || hasVariantGallery);

  if (variant) {
    push(variant.image);
    if (Array.isArray(variant.images)) {
      variant.images.forEach(push);
    }
  }
  if (!hasVariantGallery && Array.isArray(product.images)) {
    product.images.forEach(push);
  }
  if (ordered.length === 0 || (hasVariantImages && !hasVariantGallery)) {
    push(getProductImage(product));
  }
  return ordered;
}

/**
 * Filters a product list by active filter criteria.
 * @param {Product[]} products - Source catalog array.
 * @param {object} filters - Active filter state.
 * @param {string[]} [filters.categories] - Selected category slugs.
 * @param {string[]} [filters.brands] - Selected brand slugs.
 * @param {string[]} [filters.priceRanges] - Selected price bracket IDs.
 * @param {string[]} [filters.availability] - Selected availability tags ('in-stock' | 'sold-out').
 * @param {string} [filters.query] - Free-text search term.
 * @param {Array<{ id: string, min: number, max: number }>} priceBrackets - Configured price range definitions.
 * @returns {Product[]} Filtered product array.
 */
export function filterProducts(products, filters, priceBrackets) {
  const {
    categories = [],
    brands = [],
    priceRanges = [],
    availability = [],
    query = '',
  } = filters || {};

  const normalizedQuery = query.trim().toLowerCase();

  return products.filter((product) => {
    if (categories.length > 0 && !categories.includes(product.categorySlug)) {
      return false;
    }

    if (brands.length > 0 && !brands.includes(product.brandSlug)) {
      return false;
    }

    if (priceRanges.length > 0) {
      const matchesAnyBracket = priceRanges.some((rangeId) => {
        const bracket = priceBrackets.find((b) => b.id === rangeId);
        if (!bracket) return false;
        return product.price >= bracket.min && product.price <= bracket.max;
      });
      if (!matchesAnyBracket) return false;
    }

    if (availability.length > 0) {
      const inStock = isProductInStock(product);
      const matchesInStock = availability.includes('in-stock') && inStock;
      const matchesSoldOut = availability.includes('sold-out') && !inStock;
      if (!matchesInStock && !matchesSoldOut) return false;
    }

    if (normalizedQuery) {
      const haystack =
        `${product.name} ${product.brand} ${product.category} ${product.sku}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  });
}

/**
 * Sorts products immutably by the selected sort mode.
 * @param {Product[]} products - Filtered products array.
 * @param {'newest'|'price-asc'|'price-desc'} sortBy - Sort identifier.
 * @returns {Product[]} New sorted array.
 */
export function sortProducts(products, sortBy = 'newest') {
  const cloned = [...products];
  if (sortBy === 'price-asc') {
    return cloned.sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'price-desc') {
    return cloned.sort((a, b) => b.price - a.price);
  }
  return cloned.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
