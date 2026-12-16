/**
 * @file src/utils/format-price.util.js
 * @description Pure utility functions for formatting Nepalese Rupee (NPR) prices and discount savings.
 * @layer Util
 * @usedBy ProductCard, PurchasePanel, CartDrawer, OrderSummary, ComparePage, and WhatsApp formatter.
 */

import { STORE_INFO } from '../constants/app-config.constant.js';

const nprNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric amount in Nepalese Rupees (e.g., 6999 -> "NPR 6,999").
 * @param {number} amount - Numeric price in NPR.
 * @returns {string} Formatted NPR currency string.
 */
export function formatPrice(amount) {
  const safeAmount = Number.isFinite(Number(amount)) ? Math.max(0, Math.round(Number(amount))) : 0;
  return `${STORE_INFO.CURRENCY_CODE} ${nprNumberFormatter.format(safeAmount)}`;
}

/**
 * Calculates savings between an old price and current price.
 * @param {number} currentPrice - Current selling price in NPR.
 * @param {number|null|undefined} oldPrice - Original price before discount.
 * @returns {number} Positive NPR savings or 0 if not discounted.
 */
export function calculateSavings(currentPrice, oldPrice) {
  if (!Number.isFinite(Number(oldPrice)) || Number(oldPrice) <= Number(currentPrice)) {
    return 0;
  }
  return Math.round(Number(oldPrice) - Number(currentPrice));
}
