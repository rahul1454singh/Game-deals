/**
 * @file src/services/order.service.js
 * @description Order persistence service connecting to Express/MongoDB `/api/orders` with localStorage fallback when offline.
 * @layer Service
 * @usedBy CheckoutController and AccountOrdersPage.
 */

import { SERVICE_SIMULATION, STORAGE_KEYS } from '../constants/app-config.constant.js';
import { DELIVERY_ZONES } from '../constants/delivery-rules.constant.js';
import { generateOrderNumber } from '../models/order.model.js';
import { apiRequest, getAuthToken, shouldUseBackendApi } from './api.service.js';
import { readStorage, writeStorage } from './local-storage.service.js';
import { initiatePaymentSetup } from './payment.service.js';

const SEED_MOCK_ORDERS = [];

function simulateOrderDelay() {
  const { MIN_LATENCY_MS, MAX_LATENCY_MS } = SERVICE_SIMULATION;
  const delay = Math.floor(MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS));
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Fetches persisted orders (from `/api/orders/my` when authenticated with backend, else localStorage).
 * @returns {Promise<Array<import('../models/order.model.js').Order>>} User orders sorted newest first.
 */
export async function fetchMockOrders() {
  if (shouldUseBackendApi() && getAuthToken()) {
    try {
      const data = await apiRequest('/api/orders/my');
      if (Array.isArray(data?.orders)) {
        return data.orders;
      }
    } catch (err) {
      if (!err?.isBackendUnavailable && err?.status !== 401) {
        throw err;
      }
    }
  }

  await simulateOrderDelay();
  const stored = readStorage(STORAGE_KEYS.ORDERS, null);
  if (!Array.isArray(stored)) {
    writeStorage(STORAGE_KEYS.ORDERS, SEED_MOCK_ORDERS);
    return SEED_MOCK_ORDERS;
  }
  return stored;
}

/**
 * Creates and persists a new order in MongoDB Atlas via `/api/orders` (plus initializes payment setup stub) with localStorage fallback.
 * @param {Omit<import('../models/order.model.js').Order, 'orderNumber' | 'createdAt' | 'status'>} orderPayload - Checkout submission payload.
 * @returns {Promise<import('../models/order.model.js').Order>} Newly created order record.
 */
export async function createMockOrder(orderPayload) {
  if (shouldUseBackendApi()) {
    try {
      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: orderPayload,
      });
      if (data?.order) {
        const paymentGateway = data.order.payment?.gateway || 'cod';
        if (paymentGateway !== 'none' && paymentGateway !== 'cod') {
          await initiatePaymentSetup({
            orderNumber: data.order.orderNumber,
            gateway: paymentGateway,
            amount: data.order.pricing?.total || 0,
          }).catch(() => {});
        }
        const existing = readStorage(STORAGE_KEYS.ORDERS, SEED_MOCK_ORDERS);
        writeStorage(STORAGE_KEYS.ORDERS, [data.order, ...existing]);
        return data.order;
      }
    } catch (err) {
      if (!err?.isBackendUnavailable) {
        throw err;
      }
    }
  }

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
