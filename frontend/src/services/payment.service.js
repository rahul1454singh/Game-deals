/**
 * @file src/services/payment.service.js
 * @description Frontend client for Payment Setup endpoints (`/api/payments/*`) preparing future eSewa, Khalti, Fonepay, and Bank Transfer integration.
 * @layer Service
 * @usedBy CheckoutController, OrderService, and PaymentsPage.
 */

import { PAYMENT_SETUP_OPTIONS } from '../constants/delivery-rules.constant.js';
import { apiRequest, shouldUseBackendApi } from './api.service.js';

/**
 * Fetches available payment methods and gateway readiness from backend `/api/payments/methods`.
 * @returns {Promise<{ mode: string, isLiveGatewayConfigured: boolean, methods: Array<object> }>} Payment setup config.
 */
export async function fetchPaymentMethodsConfig() {
  if (shouldUseBackendApi()) {
    try {
      return await apiRequest('/api/payments/methods');
    } catch {
      // Fallback to static setup metadata when backend is offline
    }
  }

  return {
    mode: 'setup',
    isLiveGatewayConfigured: false,
    methods: PAYMENT_SETUP_OPTIONS.map((opt) => ({
      id: opt.id,
      label: opt.label,
      description: opt.description,
      status: opt.id === 'cod' ? 'active' : 'setup_ready',
    })),
  };
}

/**
 * Calls `/api/payments/initiate` to record a setup-mode payment intent on an order.
 * @param {{ orderNumber: string, gateway: string, amount: number }} payload - Payment setup parameters.
 * @returns {Promise<object>} Payment setup response.
 */
export async function initiatePaymentSetup({ orderNumber, gateway, amount }) {
  if (!shouldUseBackendApi()) {
    return {
      ok: true,
      mode: 'setup',
      paymentIntent: {
        orderNumber,
        gateway,
        amount,
        currency: 'NPR',
        status: gateway === 'cod' ? 'cod_due' : 'setup_pending',
      },
    };
  }
  return apiRequest('/api/payments/initiate', {
    method: 'POST',
    body: { orderNumber, gateway, amount },
  });
}
