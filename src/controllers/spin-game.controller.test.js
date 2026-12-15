/**
 * @file src/controllers/spin-game.controller.test.js
 * @description Unit tests for Lineup Intro checkbox gate, Guided Tour, Free Trial 3-spin coupon + 1-hour cooldown, post-checkout paid spin unlock, and cart prize claiming.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { calculatePaidSubtotal } from '../models/cart.model.js';
import { useCartController } from './cart.controller.js';
import { useSpinGameController } from './spin-game.controller.js';
import { useToastController } from './toast.controller.js';

describe('spin-game.controller', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useCartController.getState().clearCart();
    useSpinGameController.getState().resetSpinGameState();
    useToastController.getState().dismissToast();
  });

  it('blocks proceeding past Lineup Intro until Understood checkbox is checked, then opens modal with Guided Tour', () => {
    const spinStore = useSpinGameController.getState();
    spinStore.openLineupIntro();
    expect(useSpinGameController.getState().isLineupIntroOpen).toBe(true);
    expect(spinStore.proceedFromLineupIntro()).toBe(false);
    expect(useCartController.getState().isFreeGameModalOpen).toBe(false);

    spinStore.setHasAgreedIntro(true);
    expect(spinStore.proceedFromLineupIntro()).toBe(true);
    expect(useSpinGameController.getState().isLineupIntroOpen).toBe(false);
    expect(useCartController.getState().isFreeGameModalOpen).toBe(true);
    expect(useSpinGameController.getState().isTourActive).toBe(true);
    expect(useSpinGameController.getState().tourStep).toBe(0);

    spinStore.nextTourStep();
    expect(useSpinGameController.getState().tourStep).toBe(1);
    spinStore.closeGuidedTour();
    expect(useSpinGameController.getState().isTourActive).toBe(false);
  });

  it('grants 3 free trial spins with confetti & celebration popup, then starts 1-hour cooldown after 3 spins', () => {
    const spinStore = useSpinGameController.getState();

    const claim = spinStore.claimTrialSpinCoupon();
    expect(claim.ok).toBe(true);
    expect(useSpinGameController.getState().trialSpinsRemaining).toBe(3);
    expect(useSpinGameController.getState().isConfettiBurstActive).toBe(true);
    expect(useSpinGameController.getState().celebrationPopup?.couponCode).toBe('SPIN3FREE');

    // Spin 3 times (instant resolution in tests with durationMs=0)
    expect(useSpinGameController.getState().spinWheel(0).ok).toBe(true);
    expect(useSpinGameController.getState().trialSpinsRemaining).toBe(2);

    expect(useSpinGameController.getState().spinWheel(0).ok).toBe(true);
    expect(useSpinGameController.getState().trialSpinsRemaining).toBe(1);

    expect(useSpinGameController.getState().spinWheel(0).ok).toBe(true);
    expect(useSpinGameController.getState().trialSpinsRemaining).toBe(0);
    expect(useSpinGameController.getState().trialCooldownUntil).toBeGreaterThan(Date.now());

    // Cannot spin again or reclaim during 1-hour cooldown
    expect(useSpinGameController.getState().spinWheel(0)).toEqual({
      ok: false,
      reason: 'no-spins',
    });
    expect(useSpinGameController.getState().claimTrialSpinCoupon()).toEqual({
      ok: false,
      reason: 'cooldown',
    });
  });

  it('unlocks paid order spins after checkout and adds won prizes at NPR 0 without inflating paidSubtotal', () => {
    const spinStore = useSpinGameController.getState();

    const grant = spinStore.unlockPaidOrderSpins({
      orderNumber: 'GD-2026-9999',
      paidSubtotal: 32000,
    });
    expect(grant.granted).toBe(true);
    expect(grant.coupon.spinsGranted).toBe(3);
    expect(useSpinGameController.getState().paidSpinsRemaining).toBe(3);
    expect(useSpinGameController.getState().celebrationPopup?.couponCode).toBe('GD-SPIN-T3');

    // Force deterministic segment index 0 (Coiled Cable item) using spy on Math.random
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.01);
    const spinRes = useSpinGameController.getState().spinWheel(0);
    spy.mockRestore();

    expect(spinRes.ok).toBe(true);
    const wonPrizes = useSpinGameController.getState().wonPrizes;
    expect(wonPrizes).toHaveLength(1);
    expect(wonPrizes[0].title).toContain('Cable');

    // Claim won prize to cart -> price is NPR 0 and excluded from paidSubtotal
    expect(useSpinGameController.getState().claimWonPrizeToCart(wonPrizes[0].id)).toBe(true);
    const cartItems = useCartController.getState().items;
    expect(cartItems).toHaveLength(1);
    expect(cartItems[0].price).toBe(0);
    expect(cartItems[0].isFreeGift).toBe(true);
    expect(calculatePaidSubtotal(cartItems)).toBe(0);
  });
});
