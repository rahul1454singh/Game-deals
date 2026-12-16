/**
 * @file src/models/cart.model.js
 * @description Shopping cart line-item @typedef definitions and pure quantity/subtotal rules.
 * @layer Model
 * @usedBy CartController, CartDrawerView, and CheckoutController.
 */

/**
 * @typedef {object} CartItem
 * @property {string} key - Composite key `${productId}::${variantId}`.
 * @property {string} productId - Product identifier.
 * @property {string} slug - Product URL slug.
 * @property {string} categorySlug - Product category URL slug.
 * @property {string} name - Product display title.
 * @property {string} brand - Brand name.
 * @property {string} variantId - Selected variant ID.
 * @property {string} variantLabel - Selected variant display label.
 * @property {number} price - Unit price in NPR.
 * @property {number} quantity - Quantity in cart.
 * @property {number} maxStock - Maximum stock ceiling for this variant.
 * @property {string} visualTheme - Artwork theme token.
 * @property {string|null} [image] - Optional real product image URL/path.
 */

/**
 * Builds a deterministic cart line-item key from product and variant IDs.
 * @param {string} productId - Product identifier.
 * @param {string} variantId - Variant identifier.
 * @returns {string} Composite cart item key.
 */
export function buildCartItemKey(productId, variantId) {
  return `${productId}::${variantId || 'default'}`;
}

/**
 * Clamps a requested cart quantity within [1, maxStock].
 * @param {number} quantity - Desired quantity.
 * @param {number} maxStock - Available stock limit.
 * @returns {number} Safe bounded quantity.
 */
export function clampCartQuantity(quantity, maxStock) {
  const ceiling = Math.max(1, Number(maxStock) || 1);
  const parsed = Math.max(1, Math.floor(Number(quantity) || 1));
  return Math.min(parsed, ceiling);
}

/**
 * Calculates strictly the paid merchandise subtotal in NPR (excluding NPR 0 or free-gift items).
 * @param {CartItem[]} items - Array of cart line items.
 * @returns {number} Paid merchandise subtotal in NPR.
 */
export function calculatePaidSubtotal(items = []) {
  return items.reduce((sum, item) => {
    if (!item || item.isFreeGift) return sum;
    const unitPrice = Number(item.price) || 0;
    const qty = Math.max(0, Number(item.quantity) || 0);
    if (unitPrice <= 0 || qty <= 0) return sum;
    return sum + unitPrice * qty;
  }, 0);
}

/**
 * Calculates total item count and NPR subtotal from cart items.
 * @param {CartItem[]} items - Array of cart line items.
 * @returns {{ itemCount: number, subtotal: number, paidSubtotal: number }} Aggregated cart totals.
 */
export function calculateCartTotals(items = []) {
  return items.reduce(
    (acc, item) => {
      const qty = Math.max(0, Number(item?.quantity) || 0);
      const unitPrice = Math.max(0, Number(item?.price) || 0);
      acc.itemCount += qty;
      if (!item?.isFreeGift && unitPrice > 0) {
        acc.subtotal += unitPrice * qty;
        acc.paidSubtotal += unitPrice * qty;
      }
      return acc;
    },
    { itemCount: 0, subtotal: 0, paidSubtotal: 0 }
  );
}
