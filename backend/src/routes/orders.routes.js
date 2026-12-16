/**
 * @file backend/src/routes/orders.routes.js
 * @description Order creation and customer order-history endpoints persisted in MongoDB Atlas.
 */

import { Router } from 'express';
import {
  attachOptionalUser,
  requireAuth,
  requireDatabase,
} from '../middleware/auth.middleware.js';
import { OrderModel } from '../models/order.model.js';
import { ProductModel } from '../models/product.model.js';

const ORDER_NUMBER_YEAR = () => new Date().getFullYear();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SERVER_COUPONS = Object.freeze({
  HEX10: { discountPercent: 10 },
  GG500: { discountFlatNpr: 500 },
});

/**
 * Recomputes authoritative server-side discount and NPR totals to prevent client-side price tampering.
 * @param {{ subtotal: number, couponCode?: string|null, deliveryZone: string }} params - Calculation inputs.
 * @returns {{ subtotal: number, discount: number, deliveryFee: number|null, total: number, advanceRequired: number, validCoupon: string|null }} Verified NPR breakdown.
 */
export function calculateServerOrderPricing({ subtotal, couponCode, deliveryZone }) {
  const safeSubtotal = Math.max(0, Math.round(Number(subtotal) || 0));
  const code = String(couponCode || '')
    .trim()
    .toUpperCase();
  const coupon = SERVER_COUPONS[code] || null;

  let discount = 0;
  if (coupon?.discountPercent) {
    discount = Math.round((safeSubtotal * coupon.discountPercent) / 100);
  } else if (coupon?.discountFlatNpr) {
    discount = Math.min(safeSubtotal, coupon.discountFlatNpr);
  }

  const netMerchandise = Math.max(0, safeSubtotal - discount);
  const isInsideValley = deliveryZone !== 'outside-valley';
  const deliveryFee = isInsideValley ? 100 : null;
  const advanceRequired = isInsideValley ? 0 : Math.round((netMerchandise * 10) / 100);

  return {
    subtotal: safeSubtotal,
    discount,
    deliveryFee,
    total: netMerchandise + (deliveryFee ?? 0),
    advanceRequired,
    validCoupon: coupon ? code : null,
  };
}

/**
 * Normalizes a payment method label/code into a canonical payment method code and initial status.
 * @param {string} rawMethod - Selected payment method label or code.
 * @param {string} deliveryZone - Delivery zone ('inside-valley' | 'outside-valley').
 * @param {number} advanceRequired - Required 10% advance amount in NPR.
 * @returns {{ method: string, label: string, status: string, gateway: string, advanceAmount: number, note: string }} Payment setup snapshot.
 */
export function buildInitialPaymentSetup(rawMethod, deliveryZone, advanceRequired = 0) {
  const normalized = String(rawMethod || 'cod')
    .trim()
    .toLowerCase();

  let method = 'cod';
  let label = 'Cash on Delivery';
  let gateway = 'none';

  if (normalized.includes('esewa')) {
    method = 'esewa';
    label = 'eSewa Wallet (Setup Mode)';
    gateway = 'esewa';
  } else if (normalized.includes('khalti')) {
    method = 'khalti';
    label = 'Khalti Wallet (Setup Mode)';
    gateway = 'khalti';
  } else if (normalized.includes('fonepay')) {
    method = 'fonepay';
    label = 'Fonepay QR (Setup Mode)';
    gateway = 'fonepay';
  } else if (normalized.includes('bank')) {
    method = 'bank_transfer';
    label = 'Bank Transfer (Setup Mode)';
    gateway = 'bank_transfer';
  }

  const isOutside = deliveryZone === 'outside-valley';
  const status =
    method === 'cod' ? (isOutside ? 'advance_pending' : 'cod_due') : 'setup_pending';

  return {
    method,
    label,
    status,
    gateway,
    advanceAmount: Math.max(0, Number(advanceRequired) || 0),
    note:
      method === 'cod'
        ? 'Cash on Delivery selected. Payment gateway ready for future online settlement.'
        : `${label} initialized in setup mode â€” awaiting merchant gateway verification keys.`,
  };
}

export const ordersRouter = Router();

ordersRouter.use(requireDatabase);

ordersRouter.post('/', attachOptionalUser, async (req, res, next) => {
  try {
    const body = req.body || {};
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    const phone = String(body.phone || '').trim();
    const address = body.address || {};
    const items = Array.isArray(body.items) ? body.items : [];
    const freeGames = Array.isArray(body.freeGames) ? body.freeGames : [];
    const rawSpinPrizes = Array.isArray(body.spinPrizes) ? body.spinPrizes : [];
    const spinPrizesFromItems = items
      .filter((item) => item?.isFreeGift || item?.wonFromSpin)
      .map((item) => ({
        id: item.productId || item.key,
        title: item.name,
        valueNpr: Number(item.oldPrice) || 0,
        claimCode: item.claimCode || item.variantLabel || 'SPIN WIN',
        categorySlug: item.categorySlug || 'accessories',
      }));
    const spinPrizes = rawSpinPrizes.length > 0 ? rawSpinPrizes : spinPrizesFromItems;
    const deliveryZone =
      body.deliveryZone === 'outside-valley' ? 'outside-valley' : 'inside-valley';

    if (
      !EMAIL_PATTERN.test(email) ||
      phone.length < 7 ||
      !address.recipientName ||
      !address.street ||
      !address.district
    ) {
      res.status(400).json({ error: 'Complete customer contact and shipping details are required.' });
      return;
    }

    if (items.length === 0) {
      res.status(400).json({ error: 'Order must contain at least one item.' });
      return;
    }

    // Validate stock & calculate authoritative NPR prices from MongoDB products
    let serverSubtotal = 0;
    const sanitizedItems = [];
    const trackedDocsToSave = [];

    for (const item of items) {
      const qty = Math.max(1, Math.min(99, Math.round(Number(item?.quantity) || 1)));
      if (item?.isFreeGift || item?.wonFromSpin || !item?.productId) {
        const unit = item?.isFreeGift || item?.wonFromSpin ? 0 : Math.max(0, Number(item?.price) || 0);
        serverSubtotal += unit * qty;
        sanitizedItems.push({ ...item, quantity: qty, price: unit });
        continue;
      }

      const productDoc = await ProductModel.findOne({ id: item.productId });
      if (!productDoc) {
        const unit = Math.max(0, Number(item.price) || 0);
        serverSubtotal += unit * qty;
        sanitizedItems.push({ ...item, quantity: qty, price: unit });
        continue;
      }

      const hasVariants = Array.isArray(productDoc.variants) && productDoc.variants.length > 0;
      const variant = hasVariants && item.variantId
        ? productDoc.variants.find((v) => v.id === item.variantId)
        : null;
      const availableStock = variant ? Number(variant.stock || 0) : Number(productDoc.stock || 0);

      if (!productDoc.inStock || availableStock < qty) {
        res.status(409).json({
          error: `"${productDoc.name}" does not have enough stock available right now.`,
        });
        return;
      }

      const unitPrice = Math.max(
        0,
        Number(productDoc.price || 0) + (variant ? Number(variant.priceDelta) || 0 : 0)
      );
      serverSubtotal += unitPrice * qty;
      sanitizedItems.push({ ...item, quantity: qty, price: unitPrice });

      if (variant) {
        variant.stock = Math.max(0, Number(variant.stock || 0) - qty);
        productDoc.stock = productDoc.variants.reduce(
          (sum, v) => sum + Math.max(0, Number(v.stock) || 0),
          0
        );
      } else {
        productDoc.stock = Math.max(0, Number(productDoc.stock || 0) - qty);
      }
      productDoc.inStock = Number(productDoc.stock) > 0;
      trackedDocsToSave.push(productDoc);
    }

    await Promise.all(trackedDocsToSave.map((doc) => doc.save()));

    const verifiedPricing = calculateServerOrderPricing({
      subtotal: serverSubtotal,
      couponCode: body.couponCode,
      deliveryZone,
    });
    const paymentSetup = buildInitialPaymentSetup(
      body.paymentMethod,
      deliveryZone,
      verifiedPricing.advanceRequired
    );

    const orderNumber = `GD-${ORDER_NUMBER_YEAR()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const defaultStatus =
      deliveryZone === 'outside-valley'
        ? 'Pending 10% Advance Verification'
        : 'Confirmed (Preparing Dispatch)';

    const created = await OrderModel.create({
      orderNumber,
      userId: req.user?.id || null,
      createdAt: new Date().toISOString(),
      status: defaultStatus,
      deliveryZone,
      email,
      phone,
      address: {
        recipientName: String(address.recipientName).trim(),
        street: String(address.street).trim(),
        city: String(address.city || address.district).trim(),
        district: String(address.district).trim(),
        notes: String(address.notes || '').trim(),
      },
      paymentMethod: paymentSetup.label,
      payment: {
        method: paymentSetup.method,
        status: paymentSetup.status,
        gateway: paymentSetup.gateway,
        transactionRef: null,
        advanceAmount: paymentSetup.advanceAmount,
        note: paymentSetup.note,
      },
      couponCode: verifiedPricing.validCoupon,
      items: sanitizedItems,
      freeGames,
      spinPrizes,
      pricing: {
        subtotal: verifiedPricing.subtotal,
        discount: verifiedPricing.discount,
        deliveryFee: verifiedPricing.deliveryFee,
        total: verifiedPricing.total,
        advanceRequired: verifiedPricing.advanceRequired,
      },
    });

    res.status(201).json({ order: created.toJSON() });
  } catch (err) {
    next(err);
  }
});

ordersRouter.get('/my', requireAuth, async (req, res, next) => {
  try {
    const orders = await OrderModel.find({
      $or: [{ userId: req.user.id }, { email: req.user.email }],
    }).sort({ createdAt: -1 });
    res.json({ orders: orders.map((doc) => doc.toJSON()) });
  } catch (err) {
    next(err);
  }
});
