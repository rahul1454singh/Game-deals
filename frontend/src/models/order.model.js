/**
 * @file src/models/order.model.js
 * @description Order and Checkout @typedef definitions plus Nepal delivery fee and discount calculation rules.
 * @layer Model
 * @usedBy OrderService, CheckoutController, OrderSummaryView, and AccountOrdersPage.
 */

import {
  DELIVERY_RULES,
  DELIVERY_ZONES,
  MOCK_COUPONS,
} from '../constants/delivery-rules.constant.js';

/**
 * @typedef {object} OrderAddress
 * @property {string} recipientName - Full recipient name.
 * @property {string} street - Street address / tole / landmark.
 * @property {string} city - City or municipality.
 * @property {string} district - One of Nepal's 77 districts.
 * @property {string} [notes] - Optional delivery instructions.
 */

/**
 * @typedef {object} OrderPricing
 * @property {number} subtotal - Cart subtotal in NPR.
 * @property {number} discount - Applied coupon discount in NPR.
 * @property {number|null} deliveryFee - NPR 100 inside valley, or null when quoted manually outside valley.
 * @property {number} total - Payable total in NPR (subtotal - discount + known delivery fee).
 * @property {number} advanceRequired - 10% advance in NPR for outside-valley orders, else 0.
 */

/**
 * @typedef {object} Order
 * @property {string} orderNumber - Generated order reference (e.g., "GD-2026-4812").
 * @property {string} createdAt - ISO timestamp.
 * @property {string} status - Order status label.
 * @property {'inside-valley'|'outside-valley'} deliveryZone - Selected Nepal delivery zone.
 * @property {string} email - Customer email.
 * @property {string} phone - Validated Nepali mobile number.
 * @property {OrderAddress} address - Shipping destination.
 * @property {string} paymentMethod - Payment method (COD).
 * @property {string|null} couponCode - Applied coupon code if any.
 * @property {Array<import('./cart.model.js').CartItem>} items - Ordered items snapshot.
 * @property {Array<import('./free-game.model.js').FreeGame>} [freeGames] - Claimed free digital games snapshot.
 * @property {OrderPricing} pricing - Calculated pricing breakdown.
 */

/**
 * Resolves a coupon discount in NPR for a given subtotal.
 * @param {string} rawCode - User-entered coupon code.
 * @param {number} subtotal - Current cart subtotal in NPR.
 * @returns {{ valid: boolean, code: string|null, discount: number, label: string }} Coupon evaluation result.
 */
export function evaluateCoupon(rawCode, subtotal) {
  const normalized = String(rawCode ?? '')
    .trim()
    .toUpperCase();

  if (!normalized) {
    return { valid: false, code: null, discount: 0, label: '' };
  }

  const coupon = MOCK_COUPONS[normalized];
  if (!coupon) {
    return { valid: false, code: null, discount: 0, label: 'Invalid coupon code' };
  }

  let discount = 0;
  if (coupon.discountPercent) {
    discount = Math.round((subtotal * coupon.discountPercent) / 100);
  } else if (coupon.discountFlatNpr) {
    discount = Math.min(subtotal, coupon.discountFlatNpr);
  }

  return {
    valid: true,
    code: coupon.code,
    discount,
    label: coupon.label,
  };
}

/**
 * Computes delivery fee, 10% outside-valley advance note, and payable total.
 * @param {object} params - Calculation inputs.
 * @param {number} params.subtotal - Cart subtotal in NPR.
 * @param {number} [params.discount] - Discount amount in NPR.
 * @param {'inside-valley'|'outside-valley'} params.deliveryZone - Selected delivery zone.
 * @returns {OrderPricing} Complete pricing breakdown.
 */
export function calculateOrderPricing({
  subtotal,
  discount = 0,
  deliveryZone = DELIVERY_ZONES.INSIDE_VALLEY,
}) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, Number(discount) || 0));
  const netMerchandise = safeSubtotal - safeDiscount;

  const isInsideValley = deliveryZone === DELIVERY_ZONES.INSIDE_VALLEY;
  const deliveryFee = isInsideValley ? DELIVERY_RULES.INSIDE_VALLEY_FEE_NPR : null;
  const advanceRequired = isInsideValley
    ? 0
    : Math.round((netMerchandise * DELIVERY_RULES.OUTSIDE_VALLEY_ADVANCE_PERCENT) / 100);

  const total = netMerchandise + (deliveryFee ?? 0);

  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    deliveryFee,
    total,
    advanceRequired,
  };
}

/**
 * Generates a readable mock GAME DEALS order number.
 * @returns {string} Order code like "GD-2026-8412".
 */
export function generateOrderNumber() {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `GD-${year}-${randomSuffix}`;
}
