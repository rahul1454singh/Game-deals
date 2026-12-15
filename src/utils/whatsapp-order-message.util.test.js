/**
 * @file src/utils/whatsapp-order-message.util.test.js
 * @description Unit tests for prefilled WhatsApp order message text and API URL generation.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { DELIVERY_ZONES } from '../constants/delivery-rules.constant.js';
import {
  buildWhatsAppCheckoutUrl,
  buildWhatsAppOrderMessage,
} from './whatsapp-order-message.util.js';

describe('whatsapp-order-message.util', () => {
  const sampleItems = [
    {
      name: 'Ajazz AK680 V3 Hall Effect',
      variantLabel: 'Obsidian Black',
      quantity: 2,
      price: 6999,
    },
  ];

  it('includes item names, variants, quantities, and formatted NPR subtotal', () => {
    const msg = buildWhatsAppOrderMessage({
      items: sampleItems,
      subtotal: 13998,
      deliveryZone: DELIVERY_ZONES.OUTSIDE_VALLEY,
      customerName: 'Prashant Gurung',
      district: 'Kaski',
      phone: '9841234567',
    });

    expect(msg).toContain('Ajazz AK680 V3 Hall Effect (Obsidian Black) x2');
    expect(msg).toContain('Subtotal: NPR 13,998');
    expect(msg).toContain('Outside Kathmandu Valley');
    expect(msg).toContain('District: Kaski');
  });

  it('builds a valid https://api.whatsapp.com/send URL with encoded text', () => {
    const url = buildWhatsAppCheckoutUrl({
      items: sampleItems,
      subtotal: 13998,
    });

    expect(url.startsWith('https://api.whatsapp.com/send?')).toBe(true);
    expect(url).toContain('phone=');
    expect(url).toContain('Ajazz+AK680');
  });
});
