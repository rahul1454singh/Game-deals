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
    badge: 'Active',
    description:
      'Pay cash or Fonepay QR upon delivery inside Kathmandu Valley (10% advance outside valley).',
  },
  {
    id: 'esewa',
    label: 'eSewa Wallet (Setup Ready)',
    badge: 'Setup Mode',
    description: 'Order saves with eSewa gateway placeholder ready for live merchant keys.',
  },
  {
    id: 'khalti',
    label: 'Khalti Wallet (Setup Ready)',
    badge: 'Setup Mode',
    description: 'Order saves with Khalti gateway placeholder ready for live secret key.',
  },
  {
    id: 'fonepay',
    label: 'Fonepay QR (Setup Ready)',
    badge: 'Setup Mode',
    description: 'Order saves with Fonepay QR setup intent pending live verification.',
  },
  {
    id: 'bank_transfer',
    label: 'Bank Transfer / ConnectIPS (Setup Ready)',
    badge: 'Setup Mode',
    description: 'Manual bank transfer reference verified by Admin in Order Management.',
  },
]);

export const MOCK_COUPONS = Object.freeze({
  HEX10: { code: 'HEX10', discountPercent: 10, label: '10% setup discount' },
  GG500: { code: 'GG500', discountFlatNpr: 500, label: 'NPR 500 instant off' },
});
