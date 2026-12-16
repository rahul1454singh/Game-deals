/**
 * @file src/controllers/spin-game.controller.js
 * @description Zustand controller managing the Spin-the-Board game, 3-spin free trial + 1-hour cooldown, paid post-checkout spin unlocks, lineup intro agreement gate, guided tour, and full-screen confetti celebration.
 * @layer Controller
 * @usedBy LineupIntroModalView, FreeGameModalView, CouponCelebrationModalView, FullScreenConfettiEffectView, SpinBoardModalView, CheckoutPage, CheckoutConfirmationView, and FreeGamesPromoBannerView.
 */

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import {
  TRIAL_COOLDOWN_MS,
  computeNextWheelSpin,
  createDefaultSpinState,
  evaluatePaidSpinReward,
  evaluateTrialSpinStatus,
  formatCooldownTimer,
  generatePrizeClaimCode,
  getAvailableSpinsBreakdown,
} from '../models/spin-game.model.js';
import {
  getSpinConfigSync,
  readPersistedSpinState,
  writePersistedSpinState,
} from '../services/spin-game.service.js';
import { syncPostOrderSpinPrize } from '../services/order.service.js';
import { useCartController } from './cart.controller.js';
import { useToastController } from './toast.controller.js';

export const SPIN_WHEEL_DURATION_MS = 3200;
export const CONFETTI_BURST_MS = 1900;
export const GUIDED_TOUR_TOTAL_STEPS = 5;

let confettiClearTimer = null;
let spinResolveTimer = null;

/**
 * Extracts persistable spin fields from full Zustand store state.
 * @param {object} state - Store state.
 * @returns {import('../models/spin-game.model.js').SpinGamePersistedState} Persistable subset.
 */
function pickPersistedFields(state) {
  return {
    trialCouponClaimed: state.trialCouponClaimed,
    trialSpinsRemaining: state.trialSpinsRemaining,
    trialCooldownUntil: state.trialCooldownUntil,
    paidSpinsRemaining: state.paidSpinsRemaining,
    unlockedPaidCoupons: state.unlockedPaidCoupons,
    wonPrizes: state.wonPrizes,
    lastSpinResult: state.lastSpinResult,
  };
}

const initialPersisted = readPersistedSpinState();

export const useSpinGameController = create((set, get) => ({
  ...initialPersisted,

  // Overlays & Walkthrough State
  isLineupIntroOpen: false,
  hasAgreedIntro: false,
  isTourActive: false,
  tourStep: 0,
  isConfettiBurstActive: false,
  confettiBurstKey: 0,
  celebrationPopup: null,
  isSpinBoardOpen: false,
  isSpinning: false,
  wheelRotationDeg: 0,
  activeOrderSpinReward: null,

  /**
   * Opens the Step 1 Spend & Unlock overview/rules popup before entering the Free Game Vault.
   * @returns {void}
   */
  openLineupIntro: () =>
    set({
      isLineupIntroOpen: true,
      hasAgreedIntro: false,
    }),

  /**
   * Closes the Step 1 overview popup.
   * @returns {void}
   */
  closeLineupIntro: () => set({ isLineupIntroOpen: false }),

  /**
   * Updates the mandatory "Understood everything" agreement checkbox.
   * @param {boolean} agreed - Checkbox value.
   * @returns {void}
   */
  setHasAgreedIntro: (agreed) => set({ hasAgreedIntro: Boolean(agreed) }),

  /**
   * Advances from the Step 1 Info Popup into the Free Game Vault and launches the Guided Tour.
   * @returns {boolean} True if user agreed and proceeded.
   */
  proceedFromLineupIntro: () => {
    if (!get().hasAgreedIntro) return false;
    set({
      isLineupIntroOpen: false,
      isTourActive: true,
      tourStep: 0,
    });
    useCartController.getState().openFreeGameModal(null, 'all');
    return true;
  },

  /**
   * Starts or restarts the interactive Guided Tour inside the Free Game Vault modal.
   * @returns {void}
   */
  startGuidedTour: () => set({ isTourActive: true, tourStep: 0 }),

  /**
   * Advances to the next step of the Guided Tour, finishing cleanly on the last step.
   * @returns {void}
   */
  nextTourStep: () => {
    const next = get().tourStep + 1;
    if (next >= GUIDED_TOUR_TOTAL_STEPS) {
      set({ isTourActive: false, tourStep: 0 });
      return;
    }
    set({ tourStep: next });
  },

  /**
   * Moves back one step in the Guided Tour.
   * @returns {void}
   */
  prevTourStep: () => set((state) => ({ tourStep: Math.max(0, state.tourStep - 1) })),

  /**
   * Dismisses the Guided Tour.
   * @returns {void}
   */
  closeGuidedTour: () => set({ isTourActive: false, tourStep: 0 }),

  /**
   * Triggers the 1.9-second whole-screen multi-color confetti celebration burst.
   * @returns {void}
   */
  triggerConfettiBurst: () => {
    if (confettiClearTimer !== null) {
      clearTimeout(confettiClearTimer);
      confettiClearTimer = null;
    }
    set((state) => ({
      isConfettiBurstActive: true,
      confettiBurstKey: state.confettiBurstKey + 1,
    }));
    confettiClearTimer = setTimeout(() => {
      set({ isConfettiBurstActive: false });
      confettiClearTimer = null;
    }, CONFETTI_BURST_MS);
  },

  /**
   * Claims the Free Trial Spin Coupon (3 spins + 1-hour cooldown once exhausted), triggering full-screen confetti and Congratulations popup.
   * @returns {{ ok: boolean, reason?: 'cooldown'|'already-active' }} Claim outcome.
   */
  claimTrialSpinCoupon: () => {
    const { trialCoupon } = getSpinConfigSync();
    const current = pickPersistedFields(get());
    const trialStatus = evaluateTrialSpinStatus(current);

    if (trialStatus.cooldownActive) {
      useToastController.getState().showToast({
        message: `Free trial spins cooling down — next spin available in ${formatCooldownTimer(trialStatus.remainingCooldownMs)}.`,
        type: 'info',
      });
      return { ok: false, reason: 'cooldown' };
    }

    if (!trialStatus.canClaimTrial && trialStatus.spinsRemaining > 0) {
      set({ isSpinBoardOpen: true });
      return { ok: false, reason: 'already-active' };
    }

    const grantedSpins = Number(trialCoupon.spins) || 3;
    const nextPersisted = {
      ...current,
      trialCouponClaimed: true,
      trialSpinsRemaining: grantedSpins,
      trialCooldownUntil: null,
    };

    writePersistedSpinState(nextPersisted);
    set({
      ...nextPersisted,
      celebrationPopup: {
        type: 'trial',
        title: 'Congratulations! You Grabbed the Free Spin Coupon!',
        subtitle: `You got ${grantedSpins} Free Spins to try the prize wheel right now.`,
        couponCode: trialCoupon.code || 'SPIN3FREE',
        spinsGranted: grantedSpins,
        ruleNote: 'After you use all 3 free spins, wait 1 hour to get 3 more free spins.',
        howToObtain: [
          'Free Test Coupon (SPIN3FREE): Gives 3 free spins every 1 hour.',
          'Buy NPR 2,500+ & finish Checkout: Earn 1 extra Paid Spin.',
          'Buy NPR 5,000+ & finish Checkout: Earn 2 extra Paid Spins.',
          'Buy NPR 10,000+ & finish Checkout: Earn 3 extra Paid Spins!',
        ],
      },
    });
    get().triggerConfettiBurst();

    return { ok: true };
  },

  /**
   * Unlocks paid order spins strictly AFTER Checkout form + REVIEW ORDER submission succeeds.
   * @param {{ orderNumber: string, paidSubtotal: number }} params - Order details.
   * @returns {{ granted: boolean, coupon?: object }} Grant result.
   */
  unlockPaidOrderSpins: ({ orderNumber, paidSubtotal }) => {
    const { paidTiers } = getSpinConfigSync();
    const reward = evaluatePaidSpinReward(paidSubtotal, paidTiers);
    if (reward.spins <= 0) {
      set({ activeOrderSpinReward: null });
      return { granted: false };
    }

    const coupon = {
      orderNumber,
      code: reward.code,
      tier: reward.tier,
      spinsGranted: reward.spins,
      title: reward.title,
      grantedAt: new Date().toISOString(),
    };

    const current = pickPersistedFields(get());
    const nextPersisted = {
      ...current,
      paidSpinsRemaining: current.paidSpinsRemaining + reward.spins,
      unlockedPaidCoupons: [coupon, ...current.unlockedPaidCoupons],
    };

    writePersistedSpinState(nextPersisted);
    set({
      ...nextPersisted,
      activeOrderSpinReward: coupon,
      celebrationPopup: {
        type: 'paid',
        title: `Congratulations! ${reward.spins} Spin${reward.spins > 1 ? 's' : ''} Unlocked!`,
        subtitle: `Your order ${orderNumber} is done — your ${reward.title} is ready to play!`,
        couponCode: reward.code,
        spinsGranted: reward.spins,
        ruleNote: 'Click Spin below to play the prize wheel right now!',
        howToObtain: [
          `Order ${orderNumber} unlocked ${reward.spins} Paid Spin${reward.spins > 1 ? 's' : ''}.`,
          'You can win free cables, desk mats, switches, mice, earbuds, or keyboards.',
          'Want more spins later? Place another gear order of NPR 2,500 or more.',
        ],
      },
    });
    get().triggerConfettiBurst();

    return { granted: true, coupon };
  },

  /**
   * Dismisses the Congratulations celebration popup.
   * @returns {void}
   */
  closeCelebrationPopup: () => set({ celebrationPopup: null }),

  /**
   * Closes the celebration popup and immediately launches the Spin-the-Board game modal.
   * @returns {void}
   */
  openSpinBoardFromCelebration: () =>
    set({
      celebrationPopup: null,
      isSpinBoardOpen: true,
    }),

  /**
   * Opens the interactive Spin-the-Board game modal.
   * @returns {void}
   */
  openSpinBoard: () => set({ isSpinBoardOpen: true }),

  /**
   * Closes the Spin-the-Board modal (guarded while wheel animation is running, or stops cleanly).
   * @returns {void}
   */
  closeSpinBoard: () => {
    if (get().isSpinning) return;
    set({ isSpinBoardOpen: false });
  },

  /**
   * Executes one wheel spin, deducting trial or paid spin immediately and starting 1-hour cooldown when 3 trial spins run out.
   * @param {number} [durationMs=SPIN_WHEEL_DURATION_MS] - Optional animation settle duration (overridable in tests).
   * @returns {{ ok: boolean, reason?: 'spinning'|'no-spins', segment?: object }} Spin initiation result.
   */
  spinWheel: (durationMs = SPIN_WHEEL_DURATION_MS) => {
    if (get().isSpinning) {
      return { ok: false, reason: 'spinning' };
    }

    const { wheelSegments } = getSpinConfigSync();
    const current = pickPersistedFields(get());
    const nowMs = Date.now();
    const { totalSpins, trialSpins } = getAvailableSpinsBreakdown(current, nowMs);

    if (totalSpins <= 0 || wheelSegments.length === 0) {
      return { ok: false, reason: 'no-spins' };
    }

    const usingTrial = trialSpins > 0;
    const nextTrialSpins = usingTrial ? trialSpins - 1 : current.trialSpinsRemaining;
    const nextCooldownUntil =
      usingTrial && nextTrialSpins === 0 ? nowMs + TRIAL_COOLDOWN_MS : current.trialCooldownUntil;
    const nextPaidSpins = usingTrial
      ? current.paidSpinsRemaining
      : Math.max(0, current.paidSpinsRemaining - 1);

    const { segment, nextRotationDeg } = computeNextWheelSpin(
      wheelSegments,
      get().wheelRotationDeg
    );

    const preSpinPersisted = {
      ...current,
      trialSpinsRemaining: nextTrialSpins,
      trialCooldownUntil: nextCooldownUntil,
      paidSpinsRemaining: nextPaidSpins,
      lastSpinResult: null,
    };
    writePersistedSpinState(preSpinPersisted);

    set({
      ...preSpinPersisted,
      isSpinning: true,
      wheelRotationDeg: nextRotationDeg,
    });

    const finalizeSpin = () => {
      spinResolveTimer = null;
      const latest = pickPersistedFields(get());
      let wonPrize = null;
      let nextWonPrizes = latest.wonPrizes;

      if (segment.type === 'item') {
        wonPrize = {
          id: `prize-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          segmentId: segment.id,
          title: segment.fullTitle,
          valueNpr: segment.valueNpr,
          categorySlug: segment.categorySlug || 'accessories',
          claimCode: generatePrizeClaimCode(),
          wonAt: new Date().toISOString(),
          source: usingTrial ? 'trial' : 'paid',
          claimedToCart: false,
        };
        nextWonPrizes = [wonPrize, ...latest.wonPrizes];
        get().triggerConfettiBurst();
        useToastController.getState().showToast({
          message: `You won ${segment.fullTitle}! Claim your free prize.`,
          type: 'success',
        });

        const activeOrderNo = get().activeOrderSpinReward?.orderNumber;
        if (!usingTrial && activeOrderNo) {
          syncPostOrderSpinPrize(activeOrderNo, wonPrize).catch(() => {});
        }
      } else {
        const remainingNow = getAvailableSpinsBreakdown(latest).totalSpins;
        useToastController.getState().showToast({
          message:
            remainingNow > 0
              ? `Try Again! You still have ${remainingNow} spin${remainingNow > 1 ? 's' : ''} left.`
              : 'Try Again! Your spins are over — buy more gear to unlock more spins!',
          type: 'info',
        });
      }

      const resolvedPersisted = {
        ...latest,
        wonPrizes: nextWonPrizes,
        lastSpinResult: {
          segment,
          wonPrize,
          source: usingTrial ? 'trial' : 'paid',
          resolvedAt: new Date().toISOString(),
        },
      };

      writePersistedSpinState(resolvedPersisted);
      set({
        ...resolvedPersisted,
        isSpinning: false,
      });
    };

    if (spinResolveTimer !== null) {
      clearTimeout(spinResolveTimer);
    }
    if (durationMs <= 0) {
      finalizeSpin();
    } else {
      spinResolveTimer = setTimeout(finalizeSpin, durationMs);
    }

    return { ok: true, segment };
  },

  /**
   * Adds a won Spin-the-Board prize into the shopper's cart as an NPR 0 free prize item.
   * @param {string} prizeId - Won prize ID.
   * @returns {boolean} True when claimed to cart.
   */
  claimWonPrizeToCart: (prizeId) => {
    const current = pickPersistedFields(get());
    const prize = current.wonPrizes.find((p) => p.id === prizeId);
    if (!prize || prize.claimedToCart) return false;

    const added = useCartController.getState().addWonSpinPrizeItem(prize);
    if (!added) return false;

    const nextPrizes = current.wonPrizes.map((p) =>
      p.id === prizeId ? { ...p, claimedToCart: true } : p
    );
    const nextPersisted = { ...current, wonPrizes: nextPrizes };
    writePersistedSpinState(nextPersisted);
    set(nextPersisted);

    useToastController.getState().showToast({
      message: `Added won prize "${prize.title}" to your cart (FREE)!`,
      type: 'success',
      actionLabel: 'View Cart',
      onAction: () => useCartController.getState().openDrawer(),
    });
    return true;
  },

  /**
   * Clears all persisted and transient Spin-the-Board state (useful for unit tests and resets).
   * @returns {void}
   */
  resetSpinGameState: () => {
    if (confettiClearTimer !== null) {
      clearTimeout(confettiClearTimer);
      confettiClearTimer = null;
    }
    if (spinResolveTimer !== null) {
      clearTimeout(spinResolveTimer);
      spinResolveTimer = null;
    }
    const defaults = createDefaultSpinState();
    writePersistedSpinState(defaults);
    set({
      ...defaults,
      isLineupIntroOpen: false,
      hasAgreedIntro: false,
      isTourActive: false,
      tourStep: 0,
      isConfettiBurstActive: false,
      celebrationPopup: null,
      isSpinBoardOpen: false,
      isSpinning: false,
      wheelRotationDeg: 0,
      activeOrderSpinReward: null,
    });
  },
}));

/**
 * Live 1-second ticking hook returning normalized trial cooldown countdown, paid spins, and wheel config for Views.
 * @returns {{
 *   trialCoupon: object,
 *   paidTiers: Array<object>,
 *   wheelSegments: Array<import('../models/spin-game.model.js').SpinSegment>,
 *   trialStatus: ReturnType<typeof evaluateTrialSpinStatus>,
 *   cooldownFormatted: string,
 *   spins: { totalSpins: number, trialSpins: number, paidSpins: number },
 *   wonPrizes: Array<import('../models/spin-game.model.js').WonSpinPrize>,
 *   unlockedPaidCoupons: Array<object>,
 *   lastSpinResult: object|null,
 * }} Live Spin-the-Board status.
 */
export function useSpinGameStatus() {
  const trialCouponClaimed = useSpinGameController((s) => s.trialCouponClaimed);
  const trialSpinsRemaining = useSpinGameController((s) => s.trialSpinsRemaining);
  const trialCooldownUntil = useSpinGameController((s) => s.trialCooldownUntil);
  const paidSpinsRemaining = useSpinGameController((s) => s.paidSpinsRemaining);
  const unlockedPaidCoupons = useSpinGameController((s) => s.unlockedPaidCoupons);
  const wonPrizes = useSpinGameController((s) => s.wonPrizes);
  const lastSpinResult = useSpinGameController((s) => s.lastSpinResult);

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!trialCooldownUntil || nowMs >= trialCooldownUntil) return undefined;
    const interval = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= trialCooldownUntil) {
        // Persist expired cooldown cleanup automatically
        const normalized = readPersistedSpinState();
        writePersistedSpinState(normalized);
        useSpinGameController.setState({
          trialCouponClaimed: normalized.trialCouponClaimed,
          trialSpinsRemaining: normalized.trialSpinsRemaining,
          trialCooldownUntil: normalized.trialCooldownUntil,
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [trialCooldownUntil, nowMs]);

  const { trialCoupon, paidTiers, wheelSegments } = getSpinConfigSync();
  const snapshot = {
    trialCouponClaimed,
    trialSpinsRemaining,
    trialCooldownUntil,
    paidSpinsRemaining,
    unlockedPaidCoupons,
    wonPrizes,
    lastSpinResult,
  };
  const trialStatus = evaluateTrialSpinStatus(snapshot, nowMs);
  const spins = getAvailableSpinsBreakdown(snapshot, nowMs);

  return {
    trialCoupon,
    paidTiers,
    wheelSegments,
    trialStatus,
    cooldownFormatted: formatCooldownTimer(trialStatus.remainingCooldownMs),
    spins,
    wonPrizes,
    unlockedPaidCoupons,
    lastSpinResult,
  };
}
