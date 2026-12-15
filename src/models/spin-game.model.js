/**
 * @file src/models/spin-game.model.js
 * @description Pure business rules for Spin-the-Board tiers, 3-spin free trial + 1-hour cooldown timer, wheel angle math, and prize generation.
 * @layer Model
 * @usedBy SpinGameService, SpinGameController, SpinBoardModalView, and CheckoutConfirmationView.
 */

export const TRIAL_COOLDOWN_MS = 60 * 60 * 1000; // 1 hour

/**
 * @typedef {object} SpinSegment
 * @property {string} id - Unique segment identifier.
 * @property {string} label - Short label printed on wheel slice.
 * @property {string} fullTitle - Full prize name.
 * @property {'item'|'try-again'} type - Whether slice awards an item or Try Again.
 * @property {number} valueNpr - Estimated NPR value (0 for Try Again).
 * @property {string} categorySlug - Hardware category slug.
 * @property {string} color - Slice fill hex color.
 */

/**
 * @typedef {object} WonSpinPrize
 * @property {string} id - Unique prize instance ID.
 * @property {string} segmentId - Wheel segment ID.
 * @property {string} title - Prize item name.
 * @property {number} valueNpr - Regular retail value in NPR.
 * @property {string} categorySlug - Hardware category slug.
 * @property {string} claimCode - Generated claim code (e.g., "GD-PRIZE-4819").
 * @property {string} wonAt - ISO timestamp.
 * @property {'trial'|'paid'} source - Whether won using trial or paid spin.
 * @property {boolean} claimedToCart - Whether added to cart as an NPR 0 prize.
 */

/**
 * @typedef {object} SpinGamePersistedState
 * @property {boolean} trialCouponClaimed - Whether the free 3-spin trial coupon is currently claimed.
 * @property {number} trialSpinsRemaining - Remaining free trial spins (0..3).
 * @property {number|null} trialCooldownUntil - Epoch ms timestamp when the 1-hour cooldown ends.
 * @property {number} paidSpinsRemaining - Remaining spins unlocked from completed paid orders.
 * @property {Array<object>} unlockedPaidCoupons - Paid order spin coupons unlocked after checkout.
 * @property {WonSpinPrize[]} wonPrizes - Won gear prizes from the spin wheel.
 * @property {object|null} lastSpinResult - Summary of the latest spin outcome.
 */

/**
 * Returns a clean default spin-game state object.
 * @returns {SpinGamePersistedState} Initial spin game state.
 */
export function createDefaultSpinState() {
  return {
    trialCouponClaimed: false,
    trialSpinsRemaining: 0,
    trialCooldownUntil: null,
    paidSpinsRemaining: 0,
    unlockedPaidCoupons: [],
    wonPrizes: [],
    lastSpinResult: null,
  };
}

/**
 * Evaluates which paid spin tier & spin count a merchandise subtotal qualifies for after checkout.
 * @param {number} paidSubtotal - Paid cart subtotal in NPR.
 * @param {Array<object>} [paidTiers=[]] - Configured paid spin tiers.
 * @returns {{
 *   tier: number,
 *   spins: number,
 *   code: string|null,
 *   title: string,
 *   nextTier: object|null,
 *   amountToNext: number,
 * }} Paid spin reward breakdown.
 */
export function evaluatePaidSpinReward(paidSubtotal, paidTiers = []) {
  const safeSubtotal = Math.max(0, Number(paidSubtotal) || 0);
  const sorted = [...paidTiers].sort((a, b) => Number(a.minSpend) - Number(b.minSpend));

  let matched = null;
  for (const tier of sorted) {
    if (safeSubtotal >= Number(tier.minSpend)) {
      matched = tier;
    }
  }

  const nextTier = sorted.find((t) => safeSubtotal < Number(t.minSpend)) || null;
  const amountToNext = nextTier
    ? Math.max(0, Math.ceil(Number(nextTier.minSpend) - safeSubtotal))
    : 0;

  return {
    tier: matched ? Number(matched.tier) : 0,
    spins: matched ? Number(matched.spins) : 0,
    code: matched ? matched.code : null,
    title: matched ? matched.title : 'Locked (Spend NPR 5,000+)',
    nextTier,
    amountToNext,
  };
}

/**
 * Evaluates the current status of the Free Trial Spin Coupon (3 spins + 1-hour cooldown).
 * Automatically resets eligibility once the 1-hour cooldown timestamp has elapsed.
 * @param {SpinGamePersistedState} spinState - Persisted spin state.
 * @param {number} [nowMs=Date.now()] - Current epoch ms.
 * @returns {{
 *   isClaimed: boolean,
 *   spinsRemaining: number,
 *   cooldownActive: boolean,
 *   remainingCooldownMs: number,
 *   canClaimTrial: boolean,
 *   cooldownUntil: number|null,
 * }} Normalized trial coupon status.
 */
export function evaluateTrialSpinStatus(spinState, nowMs = Date.now()) {
  const cooldownUntil = Number(spinState?.trialCooldownUntil) || null;
  const spinsRemaining = Math.max(0, Number(spinState?.trialSpinsRemaining) || 0);
  const isClaimed = Boolean(spinState?.trialCouponClaimed);

  if (cooldownUntil !== null) {
    if (nowMs < cooldownUntil) {
      return {
        isClaimed: true,
        spinsRemaining: 0,
        cooldownActive: true,
        remainingCooldownMs: cooldownUntil - nowMs,
        canClaimTrial: false,
        cooldownUntil,
      };
    }

    // 1-hour cooldown expired -> user can grab 3 trial spins again
    return {
      isClaimed: false,
      spinsRemaining: 0,
      cooldownActive: false,
      remainingCooldownMs: 0,
      canClaimTrial: true,
      cooldownUntil: null,
    };
  }

  if (isClaimed && spinsRemaining > 0) {
    return {
      isClaimed: true,
      spinsRemaining,
      cooldownActive: false,
      remainingCooldownMs: 0,
      canClaimTrial: false,
      cooldownUntil: null,
    };
  }

  return {
    isClaimed: false,
    spinsRemaining: 0,
    cooldownActive: false,
    remainingCooldownMs: 0,
    canClaimTrial: true,
    cooldownUntil: null,
  };
}

/**
 * Computes total playable spins currently available (active trial spins + paid spins).
 * @param {SpinGamePersistedState} spinState - Current spin state.
 * @param {number} [nowMs=Date.now()] - Current epoch ms.
 * @returns {{ totalSpins: number, trialSpins: number, paidSpins: number }} Available spin counts.
 */
export function getAvailableSpinsBreakdown(spinState, nowMs = Date.now()) {
  const trialStatus = evaluateTrialSpinStatus(spinState, nowMs);
  const trialSpins = trialStatus.spinsRemaining;
  const paidSpins = Math.max(0, Number(spinState?.paidSpinsRemaining) || 0);
  return {
    totalSpins: trialSpins + paidSpins,
    trialSpins,
    paidSpins,
  };
}

/**
 * Selects a wheel segment and calculates the exact next cumulative CSS rotation angle
 * so the selected slice lands smoothly under the top 12-o'clock pointer.
 * @param {SpinSegment[]} segments - Ordered wheel segments.
 * @param {number} [currentRotationDeg=0] - Current cumulative wheel angle.
 * @param {number} [randomUnit=Math.random()] - Deterministic or random float in [0, 1).
 * @returns {{ segment: SpinSegment, index: number, nextRotationDeg: number }} Spin target.
 */
export function computeNextWheelSpin(segments, currentRotationDeg = 0, randomUnit = Math.random()) {
  const count = segments.length;
  const clamped = Math.max(0, Math.min(0.999999, Number(randomUnit) || 0));
  const index = Math.floor(clamped * count);
  const sliceAngle = 360 / count;

  // Segment `index` center sits at `(index + 0.5) * sliceAngle` clockwise from 12 o'clock.
  // Rotating wheel clockwise by `targetMod` moves slice `index` under the top pointer when `targetMod = 360 - sliceCenter`.
  const sliceCenter = (index + 0.5) * sliceAngle;
  const jitter = (clamped * count - index - 0.5) * (sliceAngle * 0.55);
  const desiredMod = (360 - (sliceCenter + jitter) + 360) % 360;

  const currentMod = ((currentRotationDeg % 360) + 360) % 360;
  const deltaToTarget = (desiredMod - currentMod + 360) % 360;
  const extraFullTurns = 5 * 360; // 5 crisp rotations
  const nextRotationDeg = currentRotationDeg + extraFullTurns + deltaToTarget;

  return {
    segment: segments[index],
    index,
    nextRotationDeg,
  };
}

/**
 * Generates a readable claim voucher code for a won spin-board prize.
 * @returns {string} Prize claim code (e.g., "GD-PRIZE-7412").
 */
export function generatePrizeClaimCode() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `GD-PRIZE-${digits}`;
}

/**
 * Formats remaining cooldown milliseconds into "MMm SSs" or "1h 00m" display.
 * @param {number} remainingMs - Remaining cooldown milliseconds.
 * @returns {string} Formatted countdown string.
 */
export function formatCooldownTimer(remainingMs) {
  const totalSec = Math.max(0, Math.ceil((Number(remainingMs) || 0) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}
