/**
 * @file src/models/spin-game.model.test.js
 * @description Unit tests for Spin-the-Board paid tier spin counts, 1-hour trial cooldown expiration, wheel rotation math, and timer formatting.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import spinWheelData from '../data/spinWheel.data.json';
import {
  TRIAL_COOLDOWN_MS,
  computeNextWheelSpin,
  createDefaultSpinState,
  evaluatePaidSpinReward,
  evaluateTrialSpinStatus,
  formatCooldownTimer,
  getAvailableSpinsBreakdown,
} from './spin-game.model.js';

describe('spin-game.model', () => {
  const { paidTiers, wheelSegments } = spinWheelData;

  it('calculates paid order spins across NPR spend brackets', () => {
    expect(evaluatePaidSpinReward(4500, paidTiers).spins).toBe(0);
    expect(evaluatePaidSpinReward(5000, paidTiers)).toMatchObject({
      tier: 1,
      spins: 1,
      code: 'GD-SPIN-T1',
    });
    expect(evaluatePaidSpinReward(15000, paidTiers)).toMatchObject({
      tier: 2,
      spins: 2,
      code: 'GD-SPIN-T2',
    });
    expect(evaluatePaidSpinReward(34000, paidTiers)).toMatchObject({
      tier: 3,
      spins: 3,
      code: 'GD-SPIN-T3',
    });
  });

  it('tracks 3 trial spins and enforces 1-hour cooldown until expiration', () => {
    const base = createDefaultSpinState();
    const t0 = 1_700_000_000_000;

    expect(evaluateTrialSpinStatus(base, t0).canClaimTrial).toBe(true);

    const activeState = {
      ...base,
      trialCouponClaimed: true,
      trialSpinsRemaining: 2,
      trialCooldownUntil: null,
    };
    expect(evaluateTrialSpinStatus(activeState, t0)).toMatchObject({
      spinsRemaining: 2,
      cooldownActive: false,
      canClaimTrial: false,
    });

    const coolingState = {
      ...base,
      trialCouponClaimed: true,
      trialSpinsRemaining: 0,
      trialCooldownUntil: t0 + TRIAL_COOLDOWN_MS,
    };

    const midCooldown = evaluateTrialSpinStatus(coolingState, t0 + 30 * 60 * 1000);
    expect(midCooldown.cooldownActive).toBe(true);
    expect(midCooldown.canClaimTrial).toBe(false);
    expect(formatCooldownTimer(midCooldown.remainingCooldownMs)).toBe('30:00');
    expect(getAvailableSpinsBreakdown(coolingState, t0 + 1000).totalSpins).toBe(0);

    // After 1 hour passes -> trial resets automatically
    const afterHour = evaluateTrialSpinStatus(coolingState, t0 + TRIAL_COOLDOWN_MS + 1);
    expect(afterHour.cooldownActive).toBe(false);
    expect(afterHour.canClaimTrial).toBe(true);
  });

  it('computes forward cumulative wheel rotation angles for any segment', () => {
    const result = computeNextWheelSpin(wheelSegments, 90, 0.5);
    expect(result.segment).toBe(wheelSegments[4]);
    expect(result.nextRotationDeg).toBeGreaterThan(90 + 360 * 4);
  });
});
