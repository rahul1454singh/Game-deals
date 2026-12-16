/**
 * @file backend/src/routes/payments.routes.js
 * @description Payment setup routes (/api/payments) providing gateway configuration metadata and plug-and-play initiation/verification stubs without live charges.
 */

import { Router } from 'express';
import { isDatabaseConnected } from '../config/db.js';
import { env } from '../config/env.js';
import { OrderModel } from '../models/order.model.js';

export const paymentsRouter = Router();

/**
 * Lists available payment methods and gateway setup readiness.
 */
paymentsRouter.get('/methods', (_req, res) => {
  const { mode, esewaMerchantCode, khaltiSecretKey, fonepayMerchantId } = env.payment;

  res.json({
    mode,
    isLiveGatewayConfigured: Boolean(esewaMerchantCode || khaltiSecretKey || fonepayMerchantId),
    methods: [
      {
        id: 'cod',
        label: 'Cash on Delivery',
        description: 'Pay cash or scan QR on delivery inside Kathmandu Valley (10% advance outside valley).',
        status: 'active',
      },
      {
        id: 'esewa',
        label: 'eSewa Wallet',
        description: 'Gateway placeholder configured — plug in ESEWA_MERCHANT_CODE when ready for live payments.',
        status: esewaMerchantCode ? 'configured' : 'setup_ready',
      },
      {
        id: 'khalti',
        label: 'Khalti Digital Wallet',
        description: 'Gateway placeholder configured — plug in KHALTI_SECRET_KEY when ready for live payments.',
        status: khaltiSecretKey ? 'configured' : 'setup_ready',
      },
      {
        id: 'fonepay',
        label: 'Fonepay QR',
        description: 'Gateway placeholder configured — plug in FONEPAY_MERCHANT_ID for dynamic QR payments.',
        status: fonepayMerchantId ? 'configured' : 'setup_ready',
      },
      {
        id: 'bank_transfer',
        label: 'Bank Transfer / ConnectIPS',
        description: 'Manual bank deposit confirmation handled by Admin in Order Management.',
        status: 'setup_ready',
      },
    ],
  });
});

const ALLOWED_PAYMENT_GATEWAYS = new Set(['cod', 'esewa', 'khalti', 'fonepay', 'bank_transfer']);

/**
 * Payment initiation setup stub for future gateway integration (eSewa / Khalti / Fonepay).
 */
paymentsRouter.post('/initiate', async (req, res, next) => {
  try {
    const orderNumber = String(req.body?.orderNumber || '').trim();
    const gateway = String(req.body?.gateway || 'cod')
      .trim()
      .toLowerCase();
    const amount = Math.max(0, Number(req.body?.amount) || 0);

    if (!orderNumber) {
      res.status(400).json({ error: 'orderNumber is required to initialize payment setup.' });
      return;
    }
    if (!ALLOWED_PAYMENT_GATEWAYS.has(gateway)) {
      res.status(400).json({ error: 'Unsupported payment gateway selected.' });
      return;
    }

    const setupRef = `PAY-SETUP-${Date.now()}`;

    if (isDatabaseConnected()) {
      await OrderModel.findOneAndUpdate(
        { orderNumber, 'payment.status': { $nin: ['paid', 'refunded'] } },
        {
          $set: {
            'payment.gateway': gateway,
            'payment.transactionRef': setupRef,
            'payment.status': gateway === 'cod' ? 'cod_due' : 'setup_pending',
            'payment.note': `Payment setup initialized for ${gateway.toUpperCase()} (${setupRef}).`,
          },
        }
      );
    }

    res.json({
      ok: true,
      mode: env.payment.mode,
      paymentIntent: {
        orderNumber,
        gateway,
        amount,
        currency: 'NPR',
        reference: setupRef,
        status: gateway === 'cod' ? 'cod_due' : 'setup_pending',
        nextAction:
          'Gateway keys are not enabled yet (payment setup mode). Attach merchant credentials in backend/.env to enable live redirect.',
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Payment callback verification setup stub.
 */
paymentsRouter.post('/verify', async (req, res, next) => {
  try {
    const orderNumber = String(req.body?.orderNumber || '').trim();
    const transactionRef = String(req.body?.transactionRef || '').trim();

    if (!orderNumber || !transactionRef) {
      res.status(400).json({ error: 'orderNumber and transactionRef are required.' });
      return;
    }

    res.json({
      ok: true,
      verified: false,
      mode: env.payment.mode,
      orderNumber,
      transactionRef,
      message:
        'Verification endpoint is set up and ready. Live signature verification activates once gateway keys are added.',
    });
  } catch (err) {
    next(err);
  }
});
