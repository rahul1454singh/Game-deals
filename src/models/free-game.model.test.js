/**
 * @file src/models/free-game.model.test.js
 * @description Unit tests for Free Game spend tier evaluation, eligibility checks, automatic downgrade reconciliation, and selection rules.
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
const tier1GameA = games.find((g) => g.tier === 1);
const tier1GameB = games.filter((g) => g.tier === 1)[1];
const tier2Game = games.find((g) => g.tier === 2);
const tier3GameA = games.find((g) => g.tier === 3);
const tier3GameB = games.filter((g) => g.tier === 3)[1];

describe('free-game.model', () => {
  it('evaluates all four NPR spend brackets accurately', () => {
    const t0 = evaluateFreeGameTier(3500, tiers);
    expect(t0.activeTier).toBe(0);
    expect(t0.maxPicks).toBe(0);
    expect(t0.amountToNextTier).toBe(1500);
    expect(t0.nextTier?.tier).toBe(1);

    const t1 = evaluateFreeGameTier(5000, tiers);
    expect(t1.activeTier).toBe(1);
    expect(t1.maxPicks).toBe(1);
    expect(t1.amountToNextTier).toBe(10000);
    expect(t1.progressPercent).toBeCloseTo(33.33, 1);

    const t2 = evaluateFreeGameTier(15000, tiers);
    expect(t2.activeTier).toBe(2);
    expect(t2.maxPicks).toBe(1);
    expect(t2.amountToNextTier).toBe(15000);
    expect(t2.progressPercent).toBeCloseTo(66.67, 1);

    const t3 = evaluateFreeGameTier(30000, tiers);
    expect(t3.activeTier).toBe(3);
    expect(t3.maxPicks).toBe(2);
    expect(t3.nextTier).toBeNull();
    expect(t3.amountToNextTier).toBe(0);
    expect(t3.progressPercent).toBe(100);
  });

  it('computes paidSubtotal strictly from paid gear and ignores free gift items', () => {
    const subtotal = calculatePaidSubtotal([
      { price: 4500, quantity: 1, isFreeGift: false },
      { price: 7999, quantity: 1, isFreeGift: true },
      { price: 0, quantity: 2 },
    ]);
    expect(subtotal).toBe(4500);
  });

  it('enforces tier eligibility and blocks duplicate selections', () => {
    expect(isGameEligibleForTier(tier1GameA, 0)).toBe(false);
    expect(isGameEligibleForTier(tier1GameA, 1)).toBe(true);
    expect(isGameEligibleForTier(tier2Game, 1)).toBe(false);
    expect(isGameEligibleForTier(tier2Game, 2)).toBe(true);
    expect(isGameEligibleForTier(tier3GameA, 2)).toBe(false);
    expect(isGameEligibleForTier(tier3GameA, 3)).toBe(true);

    const tier3Status = evaluateFreeGameTier(32000, tiers);
    const first = selectFreeGameInList({
      selectedFreeGames: [],
      game: tier3GameA,
      tierStatus: tier3Status,
    });
    expect(first.ok).toBe(true);
    expect(first.nextSelectedFreeGames).toHaveLength(1);

    const duplicate = selectFreeGameInList({
      selectedFreeGames: first.nextSelectedFreeGames,
      game: tier3GameA,
      tierStatus: tier3Status,
    });
    expect(duplicate.ok).toBe(false);
    expect(duplicate.reason).toBe('duplicate');

    const second = selectFreeGameInList({
      selectedFreeGames: first.nextSelectedFreeGames,
      game: tier1GameA,
      tierStatus: tier3Status,
    });
    expect(second.ok).toBe(true);
    expect(second.nextSelectedFreeGames).toHaveLength(2);

    const third = selectFreeGameInList({
      selectedFreeGames: second.nextSelectedFreeGames,
      game: tier3GameB,
      tierStatus: tier3Status,
    });
    expect(third.ok).toBe(false);
    expect(third.reason).toBe('limit-reached');
  });

  it('reconciles ineligible higher-tier picks and trims excess selections when subtotal drops', () => {
    // Dropped from Tier 3 [Tier 3 AAA, Tier 1 Indie] to Tier 2 (NPR 20,000) -> removes Tier 3, keeps Tier 1
    const drop3To2 = reconcileSelectedFreeGames({
      selectedFreeGames: [tier3GameA, tier1GameA],
      paidSubtotal: 20000,
      tiers,
      catalogGames: games,
    });
    expect(drop3To2.nextSelectedFreeGames.map((g) => g.id)).toEqual([tier1GameA.id]);
    expect(drop3To2.removedGames.map((g) => g.id)).toEqual([tier3GameA.id]);
    expect(drop3To2.adjustmentNotice).toContain('NPR 30,000');

    // Dropped from Tier 3 [Tier 1 Indie, Tier 2 AA] to Tier 2 (max 1 pick) -> keeps higher-tier Tier 2 AA
    const trimExcess = reconcileSelectedFreeGames({
      selectedFreeGames: [tier1GameA, tier2Game],
      paidSubtotal: 18000,
      tiers,
      catalogGames: games,
    });
    expect(trimExcess.nextSelectedFreeGames.map((g) => g.id)).toEqual([tier2Game.id]);
    expect(trimExcess.removedGames.map((g) => g.id)).toEqual([tier1GameA.id]);
    expect(trimExcess.adjustmentNotice).toContain('1 free game limit');

    // Dropped below Tier 1 (< 5,000) -> removes all picks
    const dropToZero = reconcileSelectedFreeGames({
      selectedFreeGames: [tier1GameB],
      paidSubtotal: 3000,
      tiers,
      catalogGames: games,
    });
    expect(dropToZero.nextSelectedFreeGames).toHaveLength(0);
    expect(dropToZero.removedGames).toHaveLength(1);
    expect(dropToZero.adjustmentNotice).toContain('NPR 5,000');
    expect(calculateFreeGamesValue([tier1GameA, tier3GameA])).toBe(
      tier1GameA.regularPrice + tier3GameA.regularPrice
    );
  });
});
