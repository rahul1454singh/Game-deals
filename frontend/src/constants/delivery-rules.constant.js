/**
 * @file src/constants/delivery-rules.constant.js
 * @description Nepal delivery zones, fee calculations, advance rules, and valid mock promo coupons.
 * @layer Constant
 * @usedBy CheckoutModel, CheckoutController, PurchasePanelView, ShippingPage, and DeliveryLocationStepView.
 */

export const DELIVERY_ZONES = Object.freeze({
  INSIDE_VALLEY: 'inside-valley',
  OUTSIDE_VALLEY: 'outside-valley',
});

export const DELIVERY_RULES = Object.freeze({
  INSIDE_VALLEY_DISTRICTS: ['Kathmandu', 'Lalitpur', 'Bhaktapur'],
  INSIDE_VALLEY_FEE_NPR: 100,
  OUTSIDE_VALLEY_ADVANCE_PERCENT: 10,
  INSIDE_VALLEY_ETA: 'Same day – 24 hours',
  OUTSIDE_VALLEY_ETA: '3 – 6 business days',
  PAYMENT_METHOD_COD: 'Cash on Delivery',
});

export const PAYMENT_SETUP_OPTIONS = Object.freeze([
  {
    id: 'cod',
    label: 'Cash on Delivery',
    badge: 'Instant Confirm',
    description:
      'Pay cash or Fonepay QR on delivery — marked confirmed automatically when you click Review Order.',
  },
  {
    id: 'esewa',
    label: 'eSewa Digital Wallet',
    badge: 'Instant Confirm',
    description:
      'Choose eSewa and click Review Order to confirm your order and payment automatically.',
  },
  {
    id: 'khalti',
    label: 'Khalti Digital Wallet',
    badge: 'Instant Confirm',
    description:
      'Choose Khalti and click Review Order to confirm your order and payment automatically.',
  },
  {
    id: 'fonepay',
    label: 'Fonepay QR',
    badge: 'Instant Confirm',
    description:
      'Choose Fonepay QR and click Review Order to confirm your order and payment automatically.',
  },
  {
    id: 'bank_transfer',
    label: 'Bank Transfer / ConnectIPS',
    badge: 'Instant Confirm',
    description:
      'Choose Bank Transfer and click Review Order to confirm your order and payment automatically.',
  },
]);

export const MOCK_COUPONS = Object.freeze({
  HEX10: { code: 'HEX10', discountPercent: 10, label: '10% setup discount' },
  GG500: { code: 'GG500', discountFlatNpr: 500, label: 'NPR 500 instant off' },
});
