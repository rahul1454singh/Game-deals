/**
 * @file src/services/order.service.js
 * @description Mock order creation and localStorage order history persistence with simulated async latency.
 * @layer Service
 * @usedBy CheckoutController and AccountOrdersPage.
 */

import { SERVICE_SIMULATION, STORAGE_KEYS } from '../constants/app-config.constant.js';
import { DELIVERY_RULES, DELIVERY_ZONES } from '../constants/delivery-rules.constant.js';
import { generateOrderNumber } from '../models/order.model.js';
import { readStorage, writeStorage } from './local-storage.service.js';

const SEED_MOCK_ORDERS = [
  {
    orderNumber: 'GD-2026-1042',
    createdAt: '2026-11-18T11:30:00Z',
    status: 'Delivered',
    deliveryZone: DELIVERY_ZONES.INSIDE_VALLEY,
    email: 'demo@gamedeals.com.np',
    phone: '9841000001',
    address: {
      recipientName: 'Aarav Shrestha',
      street: 'Jhamsikhel Road, Ward 3',
      city: 'Lalitpur',
      district: 'Lalitpur',
      notes: 'Call upon arrival near café',
    },
    paymentMethod: DELIVERY_RULES.PAYMENT_METHOD_COD,
    couponCode: null,
    items: [
      {
        key: 'prod-ajazz-ak680-he::var-ak680-obs',
        productId: 'prod-ajazz-ak680-he',
        slug: 'ajazz-ak680-v3-hall-effect',
        categorySlug: 'keyboard',
        name: 'Ajazz AK680 V3 Hall Effect',
        brand: 'Ajazz',
        variantId: 'var-ak680-obs',
        variantLabel: 'Obsidian Black / Arctic Magnetic',
        price: 6999,
        quantity: 1,
        maxStock: 8,
        visualTheme: 'violet-keyboard',
      },
    ],
    pricing: {
      subtotal: 6999,
      discount: 0,
      deliveryFee: 100,
      total: 7099,
      advanceRequired: 0,
    },
  },
];

/**
 * Simulates async network delay for order operations.
 * @returns {Promise<void>} Resolves after 300-600ms.
 */
function simulateOrderDelay() {
  const { MIN_LATENCY_MS, MAX_LATENCY_MS } = SERVICE_SIMULATION;
  const delay = Math.floor(MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS));
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Fetches persisted mock orders, seeding an initial sample order on first run.
 * @returns {Promise<Array<import('../models/order.model.js').Order>>} User orders sorted newest first.
 */
export async function fetchMockOrders() {
  await simulateOrderDelay();
  const stored = readStorage(STORAGE_KEYS.ORDERS, null);
  if (!Array.isArray(stored)) {
    writeStorage(STORAGE_KEYS.ORDERS, SEED_MOCK_ORDERS);
    return SEED_MOCK_ORDERS;
  }
  return stored;
}

/**
 * Creates and persists a new mock order from checkout state.
 * @param {Omit<import('../models/order.model.js').Order, 'orderNumber' | 'createdAt' | 'status'>} orderPayload - Checkout submission payload.
 * @returns {Promise<import('../models/order.model.js').Order>} Newly created order record.
 */
export async function createMockOrder(orderPayload) {
  await simulateOrderDelay();
  const existing = readStorage(STORAGE_KEYS.ORDERS, SEED_MOCK_ORDERS);
  const newOrder = {
    ...orderPayload,
    freeGames: Array.isArray(orderPayload.freeGames) ? orderPayload.freeGames : [],
    orderNumber: generateOrderNumber(),
    createdAt: new Date().toISOString(),
    status:
      orderPayload.deliveryZone === DELIVERY_ZONES.OUTSIDE_VALLEY
        ? 'Pending 10% Advance Verification'
        : 'Confirmed (Preparing Dispatch)',
  };
  writeStorage(STORAGE_KEYS.ORDERS, [newOrder, ...existing]);
  return newOrder;
}
