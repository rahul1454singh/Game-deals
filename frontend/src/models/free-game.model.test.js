/**
 * @file src/models/free-game.model.test.js
 * @description Unit tests for Free Game spend tier evaluation, NPR value-budget caps, eligibility checks, automatic downgrade reconciliation, and selection rules.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import {
  calculateFreeGamesValue,
  evaluateFreeGameTier,
  isGameEligibleForTier,
  reconcileSelectedFreeGames,
  selectFreeGameInList,
} from './free-game.model.js';
import { calculatePaidSubtotal } from './cart.model.js';
import freeGamesData from '../data/freeGames.data.json';

const { tiers, games } = freeGamesData;
const tier1GameA = games.find((g) => g.tier === 1); // Hollow Knight (550)
const tier1GameB = games.filter((g) => g.tier === 1)[1]; // Hades (599)
const tier2GameA = games.find((g) => g.tier === 2); // RDR2 (1850)
const tier2GameB = games.find((g) => g.id === 'game-it-takes-two'); // It Takes Two (1299)
const tier3GameA = games.find((g) => g.tier === 3); // Elden Ring (3199)

describe('free-game.model', () => {
  it('evaluates all four NPR spend brackets and value caps accurately', () => {
    const t0 = evaluateFreeGameTier(1500, tiers);
    expect(t0.activeTier).toBe(0);
    expect(t0.maxPicks).toBe(0);
    expect(t0.maxRewardValue).toBe(0);
    expect(t0.amountToNextTier).toBe(1000);
    expect(t0.nextTier?.tier).toBe(1);

    const t1 = evaluateFreeGameTier(2500, tiers);
    expect(t1.activeTier).toBe(1);
    expect(t1.maxPicks).toBe(1);
    expect(t1.maxRewardValue).toBe(600);
    expect(t1.amountToNextTier).toBe(2500);
    expect(t1.progressPercent).toBeCloseTo(33.33, 1);

    const t2 = evaluateFreeGameTier(5000, tiers);
    expect(t2.activeTier).toBe(2);
    expect(t2.maxPicks).toBeNull();
    expect(t2.maxRewardValue).toBe(2000);
    expect(t2.amountToNextTier).toBe(5000);
    expect(t2.progressPercent).toBeCloseTo(66.67, 1);

    const t3 = evaluateFreeGameTier(10000, tiers);
    expect(t3.activeTier).toBe(3);
    expect(t3.maxPicks).toBeNull();
    expect(t3.maxRewardValue).toBe(3500);
    expect(t3.nextTier).toBeNull();
    expect(t3.amountToNextTier).toBe(0);
    expect(t3.progressPercent).toBe(100);
  });

  it('computes paidSubtotal strictly from paid gear and ignores free gift items', () => {
    const subtotal = calculatePaidSubtotal([
      { price: 2200, quantity: 1, isFreeGift: false },
      { price: 3499, quantity: 1, isFreeGift: true },
      { price: 0, quantity: 2 },
    ]);
    expect(subtotal).toBe(2200);
  });

  it('enforces tier eligibility, blocks duplicates, and enforces Tier 1 single pick vs Tier 2/3 NPR value budgets', () => {
    expect(isGameEligibleForTier(tier1GameA, 0)).toBe(false);
    expect(isGameEligibleForTier(tier1GameA, 1, [], 600)).toBe(true);
    expect(isGameEligibleForTier(tier2GameA, 1, [], 600)).toBe(false);
    expect(isGameEligibleForTier(tier2GameA, 2, [], 2000)).toBe(true);
    expect(isGameEligibleForTier(tier3GameA, 2, [], 2000)).toBe(false);
    expect(isGameEligibleForTier(tier3GameA, 3, [], 3500)).toBe(true);

    // Tier 1 (NPR 2,500+) -> single pick up to NPR 600, auto-swaps when selecting another
    const tier1Status = evaluateFreeGameTier(3000, tiers);
    const t1First = selectFreeGameInList({
      selectedFreeGames: [],
      game: tier1GameA,
      tierStatus: tier1Status,
    });
    expect(t1First.ok).toBe(true);
    const t1Swap = selectFreeGameInList({
      selectedFreeGames: t1First.nextSelectedFreeGames,
      game: tier1GameB,
      tierStatus: tier1Status,
    });
    expect(t1Swap.ok).toBe(true);
    expect(t1Swap.action).toBe('swapped');
    expect(t1Swap.nextSelectedFreeGames.map((g) => g.id)).toEqual([tier1GameB.id]);

    // Tier 2 (NPR 5,000+) -> multiple games within NPR 2,000 budget (1299 + 550 = 1849 <= 2000)
    const tier2Status = evaluateFreeGameTier(6000, tiers);
    const t2First = selectFreeGameInList({
      selectedFreeGames: [],
      game: tier2GameB,
      tierStatus: tier2Status,
    });
    expect(t2First.ok).toBe(true);

    const duplicate = selectFreeGameInList({
      selectedFreeGames: t2First.nextSelectedFreeGames,
      game: tier2GameB,
      tierStatus: tier2Status,
    });
    expect(duplicate.ok).toBe(false);
    expect(duplicate.reason).toBe('duplicate');

    const t2Second = selectFreeGameInList({
      selectedFreeGames: t2First.nextSelectedFreeGames,
      game: tier1GameA,
      tierStatus: tier2Status,
    });
    expect(t2Second.ok).toBe(true);
    expect(t2Second.nextSelectedFreeGames).toHaveLength(2);

    // Adding Hades (599) pushes total to 2448 > 2000 -> blocked with budget-exceeded
    const t2OverBudget = selectFreeGameInList({
      selectedFreeGames: t2Second.nextSelectedFreeGames,
      game: tier1GameB,
      tierStatus: tier2Status,
    });
    expect(t2OverBudget.ok).toBe(false);
    expect(t2OverBudget.reason).toBe('budget-exceeded');
  });

  it('reconciles ineligible higher-tier picks and trims excess picks or over-budget items when subtotal drops', () => {
    // Dropped from Tier 3 [Tier 3 Elden Ring (3199), Tier 1 Hollow Knight (550)] -> Tier 2 (NPR 6,000, cap 2000)
    const drop3To2 = reconcileSelectedFreeGames({
      selectedFreeGames: [tier3GameA, tier1GameA],
      paidSubtotal: 6000,
      tiers,
      catalogGames: games,
    });
    expect(drop3To2.nextSelectedFreeGames.map((g) => g.id)).toEqual([tier1GameA.id]);
    expect(drop3To2.removedGames.map((g) => g.id)).toEqual([tier3GameA.id]);
    expect(drop3To2.adjustmentNotice).toContain('NPR 10,000');

    // Dropped from Tier 3 [RDR2 (1850), It Takes Two (1299)] (total 3149) -> Tier 2 (cap 2000) keeps RDR2 (1850)
    const trimBudget = reconcileSelectedFreeGames({
      selectedFreeGames: [tier2GameA, tier2GameB],
      paidSubtotal: 6000,
      tiers,
      catalogGames: games,
    });
    expect(trimBudget.nextSelectedFreeGames.map((g) => g.id)).toEqual([tier2GameA.id]);
    expect(trimBudget.removedGames.map((g) => g.id)).toEqual([tier2GameB.id]);
    expect(trimBudget.adjustmentNotice).toContain('NPR 2,000');

    // Dropped from Tier 2 [Hollow Knight (550), Hades (599)] -> Tier 1 (NPR 3,000, max 1 pick up to 600) keeps higher-value Hades
    const trimTier1 = reconcileSelectedFreeGames({
      selectedFreeGames: [tier1GameA, tier1GameB],
      paidSubtotal: 3000,
      tiers,
      catalogGames: games,
    });
    expect(trimTier1.nextSelectedFreeGames.map((g) => g.id)).toEqual([tier1GameB.id]);
    expect(trimTier1.removedGames.map((g) => g.id)).toEqual([tier1GameA.id]);
    expect(trimTier1.adjustmentNotice).toContain('1 free game limit');

    // Dropped below Tier 1 (< 2,500) -> removes all picks
    const dropToZero = reconcileSelectedFreeGames({
      selectedFreeGames: [tier1GameB],
      paidSubtotal: 1500,
      tiers,
      catalogGames: games,
    });
    expect(dropToZero.nextSelectedFreeGames).toHaveLength(0);
    expect(dropToZero.removedGames).toHaveLength(1);
    expect(dropToZero.adjustmentNotice).toContain('NPR 2,500');
    expect(calculateFreeGamesValue([tier1GameA, tier3GameA])).toBe(
      tier1GameA.regularPrice + tier3GameA.regularPrice
    );
  });
});
