/**
 * @file src/utils/whatsapp-order-message.util.js
 * @description Builds prefilled WhatsApp order messages and deep links for Cart and Outside-Valley Checkout.
 * @layer Util
 * @usedBy WhatsAppCheckoutButtonView and CheckoutPage.
 */

import { STORE_INFO } from '../constants/app-config.constant.js';
import { DELIVERY_ZONES } from '../constants/delivery-rules.constant.js';
import { formatPrice } from './format-price.util.js';

/**
 * Formats cart items, subtotal, and optional delivery info into a clean WhatsApp message string.
 * @param {object} params - Message builder parameters.
 * @param {Array<{ name: string, variantLabel?: string, quantity: number, price: number }>} params.items - Cart line items.
 * @param {Array<{ title: string, platform?: string }>} [params.freeGames] - Claimed free gift games.
 * @param {number} params.subtotal - Subtotal amount in NPR.
 * @param {string} [params.deliveryZone] - Optional delivery zone identifier.
 * @param {string} [params.customerName] - Optional recipient name.
 * @param {string} [params.district] - Optional Nepal district name.
 * @param {string} [params.phone] - Optional Nepali mobile number.
 * @returns {string} Plain-text formatted order message ready for URL encoding.
 */
export function buildWhatsAppOrderMessage({
  items = [],
  freeGames = [],
  subtotal = 0,
  deliveryZone = '',
  customerName = '',
  district = '',
  phone = '',
}) {
  const lines = [`Hello ${STORE_INFO.NAME}! I would like to place an order:`, ''];

  items.forEach((item, index) => {
    const variantSuffix = item.variantLabel ? ` (${item.variantLabel})` : '';
    const lineTotal = formatPrice(item.price * item.quantity);
    lines.push(`${index + 1}. ${item.name}${variantSuffix} x${item.quantity} — ${lineTotal}`);
  });

  if (Array.isArray(freeGames) && freeGames.length > 0) {
    lines.push('');
    lines.push('Unlocked Free Games (NPR 0):');
    freeGames.forEach((game, index) => {
      const platformSuffix = game.platform ? ` (${game.platform})` : '';
      lines.push(`• [FREE GIFT ${index + 1}] ${game.title}${platformSuffix} — NPR 0`);
    });
  }

  lines.push('');
  lines.push(`Subtotal: ${formatPrice(subtotal)}`);

  if (deliveryZone === DELIVERY_ZONES.OUTSIDE_VALLEY) {
    lines.push('Delivery: Outside Kathmandu Valley (10% advance & courier fee confirmation)');
  } else if (deliveryZone === DELIVERY_ZONES.INSIDE_VALLEY) {
    lines.push('Delivery: Inside Kathmandu Valley (NPR 100)');
  }

  if (customerName || district || phone) {
    lines.push('');
    if (customerName) lines.push(`Name: ${customerName}`);
    if (phone) lines.push(`Phone: ${phone}`);
    if (district) lines.push(`District: ${district}`);
  }

  return lines.join('\n');
}

/**
 * Generates a full `https://api.whatsapp.com/send` URL with prefilled order text.
 * @param {Parameters<typeof buildWhatsAppOrderMessage>[0]} params - Message builder parameters.
 * @returns {string} Encoded WhatsApp API URL.
 */
export function buildWhatsAppCheckoutUrl(params) {
  const message = buildWhatsAppOrderMessage(params);
  const query = new URLSearchParams({
    phone: STORE_INFO.WHATSAPP_PHONE,
    text: message,
  });
  return `https://api.whatsapp.com/send?${query.toString()}`;
}
