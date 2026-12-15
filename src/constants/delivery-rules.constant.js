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

export const MOCK_COUPONS = Object.freeze({
  HEX10: { code: 'HEX10', discountPercent: 10, label: '10% setup discount' },
  GG500: { code: 'GG500', discountFlatNpr: 500, label: 'NPR 500 instant off' },
});
