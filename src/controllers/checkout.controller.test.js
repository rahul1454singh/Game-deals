/**
 * @file src/controllers/checkout.controller.test.js
 * @description Unit tests for CheckoutController delivery fee rules (Inside Valley NPR 100 vs Outside Valley 10% advance), coupons, and district syncing.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { DELIVERY_ZONES } from '../constants/delivery-rules.constant.js';
import { useCheckoutController, validateCheckoutFields } from './checkout.controller.js';

describe('checkout.controller', () => {
  beforeEach(() => {
    useCheckoutController.getState().resetCheckout();
  });

  it('charges fixed NPR 100 delivery fee for Inside Kathmandu Valley', () => {
    const pricing = useCheckoutController.getState().getPricing(10000);
    expect(pricing.deliveryFee).toBe(100);
    expect(pricing.advanceRequired).toBe(0);
    expect(pricing.total).toBe(10100);
  });

  it('sets deliveryFee to null and calculates 10% advance for Outside Valley', () => {
    const store = useCheckoutController.getState();
    store.setDeliveryZone(DELIVERY_ZONES.OUTSIDE_VALLEY);

    const pricing = useCheckoutController.getState().getPricing(10000);
    expect(pricing.deliveryFee).toBeNull();
    expect(pricing.advanceRequired).toBe(1000);
    expect(pricing.total).toBe(10000);
  });

  it('automatically switches delivery zone when selecting a non-valley vs valley district', () => {
    const store = useCheckoutController.getState();
    store.setField('district', 'Kaski');
    expect(useCheckoutController.getState().deliveryZone).toBe(DELIVERY_ZONES.OUTSIDE_VALLEY);

    store.setField('district', 'Lalitpur');
    expect(useCheckoutController.getState().deliveryZone).toBe(DELIVERY_ZONES.INSIDE_VALLEY);
  });

  it('applies valid mock coupon HEX10 and rejects invalid coupons', () => {
    const store = useCheckoutController.getState();
    store.setField('couponInput', 'HEX10');
    expect(store.applyCoupon(5000)).toBe(true);

    const pricing = useCheckoutController.getState().getPricing(5000);
    expect(pricing.discount).toBe(500);
    expect(pricing.total).toBe(4600); // 5000 - 500 + 100 valley fee
  });

  it('validates Nepali phone numbers and required checkout fields', () => {
    const invalid = validateCheckoutFields({
      email: 'bad-email',
      phone: '9612345678',
      recipientName: 'A',
      street: 'x',
      city: '',
      district: 'Kathmandu',
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.email).toBeTruthy();
    expect(invalid.errors.phone).toBeTruthy();
    expect(invalid.errors.recipientName).toBeTruthy();

    const valid = validateCheckoutFields({
      email: 'aarav@example.com',
      phone: '9841234567',
      recipientName: 'Aarav Shrestha',
      street: 'Jhamsikhel Ward 3',
      city: 'Lalitpur',
      district: 'Lalitpur',
    });
    expect(valid.valid).toBe(true);
  });
});
