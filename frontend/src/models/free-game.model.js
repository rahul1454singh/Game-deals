/**
 * @file src/models/free-game.model.js
 * @description Free Games tier thresholds, value-budget caps, eligibility evaluation, progress calculation, and cart reconciliation pure business rules.
 * @layer Model
 * @usedBy FreeGamesService, CartController, FreeGamesMilestoneBarView, FreeGameModalView, and CheckoutPage.
 */

import { formatPrice } from '../utils/format-price.util.js';

/**
 * @typedef {object} FreeGameTierConfig
 * @property {number} tier - Tier level (1, 2, or 3).
 * @property {string} id - Tier identifier.
 * @property {string} name - Display tier name (e.g., "Tier 1").
 * @property {string} label - Short reward cap label.
 * @property {number} minSpend - Minimum paid subtotal in NPR required to unlock this tier.
 * @property {number|null} maxPicks - Maximum number of free games allowed at this tier (null = unlimited count within maxRewardValue).
 * @property {number} maxRewardValue - Maximum combined free game value in NPR allowed at this tier.
 * @property {string} badgeText - Formatted threshold label.
 * @property {string} rewardSummary - Concise reward description.
 * @property {string} description - Detailed tier description.
 */

/**
 * @typedef {object} FreeGame
 * @property {string} id - Unique digital game identifier.
 * @property {string} title - Game display title.
 * @property {string} platform - Platform key label (e.g., "Steam PC Key", "Epic Games", "PS5 / Xbox Digital").
 * @property {string} genre - Game genre label.
 * @property {1|2|3} tier - Minimum unlock tier (1, 2, or 3).
 * @property {number} regularPrice - Regular retail value in NPR (shown crossed out).
 * @property {string} coverImage - Local cover artwork path or external URL.
 * @property {string} [accentColor] - Theme accent hex color for resilient fallback cards.
 * @property {string} [description] - Short game blurb.
 */

/**
 * @typedef {object} FreeGameMilestone
 * @property {number} tier - Tier number (1..3).
 * @property {string} name - Tier label.
 * @property {string} label - Short reward value cap label.
 * @property {number} minSpend - Threshold in NPR.
 * @property {number|null} maxPicks - Max picks unlocked at this milestone (null = budget-based).
 * @property {number} maxRewardValue - Max free game value budget in NPR.
 * @property {boolean} unlocked - Whether paidSubtotal meets minSpend.
 * @property {number} positionPercent - Horizontal percentage marker (0..100) matching segmented bar.
 * @property {string} rewardSummary - Short reward text.
 */

/**
 * @typedef {object} FreeGameTierStatus
 * @property {number} paidSubtotal - Paid merchandise subtotal in NPR.
 * @property {0|1|2|3} activeTier - Active unlocked tier (0 when below Tier 1).
 * @property {FreeGameTierConfig|null} activeTierMeta - Active tier metadata or null.
 * @property {number|null} maxPicks - Maximum allowed free game picks (0 when locked, 1 at Tier 1 / test unlock, or null for multi-pick budget tiers).
 * @property {number} maxRewardValue - Maximum total free game retail value allowed in NPR.
 * @property {FreeGameTierConfig|null} nextTier - Next tier to unlock, or null at max tier.
 * @property {number} amountToNextTier - Additional NPR spend needed to reach nextTier.
 * @property {number} progressPercent - Piecewise segmented progress percentage [0, 100].
 * @property {FreeGameMilestone[]} milestones - Milestone markers with positions and unlock flags.
 * @property {boolean} hasTestUnlock - True when at least one game is test-unlocked for previewing.
 */

/**
 * Sorts tier configurations ascending by minimum spend threshold.
 * @param {FreeGameTierConfig[]} [tiers=[]] - Tier configuration list.
 * @returns {FreeGameTierConfig[]} Sorted tiers array.
 */
export function sortTiersAscending(tiers = []) {
  return [...tiers].sort((a, b) => Number(a.minSpend) - Number(b.minSpend));
}

/**
 * Computes total crossed-out regular NPR value of claimed free games.
 * @param {FreeGame[]} [selectedFreeGames=[]] - Claimed free games.
 * @returns {number} Combined retail value in NPR.
 */
export function calculateFreeGamesValue(selectedFreeGames = []) {
  return selectedFreeGames.reduce(
    (sum, game) => sum + Math.max(0, Number(game?.regularPrice) || 0),
    0
  );
}

/**
 * Evaluates active reward tier, pick allowance, value-cap budget, next milestone gap, and segmented progress percentage.
 * @param {number} paidSubtotal - Paid merchandise subtotal in NPR (free items excluded).
 * @param {FreeGameTierConfig[]} [tiers=[]] - Tier configuration list.
 * @param {string[]} [unlockedGameIds=[]] - Optional game IDs explicitly unlocked for instant testing.
 * @returns {FreeGameTierStatus} Complete tier status snapshot.
 */
export function evaluateFreeGameTier(paidSubtotal, tiers = [], unlockedGameIds = []) {
  const safeSubtotal = Math.max(0, Number(paidSubtotal) || 0);
  const sortedTiers = sortTiersAscending(tiers);
  const hasTestUnlock = Array.isArray(unlockedGameIds) && unlockedGameIds.length > 0;

  let activeTierMeta = null;
  for (const tier of sortedTiers) {
    if (safeSubtotal >= Number(tier.minSpend)) {
      activeTierMeta = tier;
    }
  }

  const activeTier = activeTierMeta ? Number(activeTierMeta.tier) : 0;
  let maxPicks = 0;
  let maxRewardValue = 0;

  if (activeTierMeta) {
    maxPicks =
      activeTierMeta.maxPicks === null || activeTierMeta.maxPicks === undefined
        ? null
        : Number(activeTierMeta.maxPicks);
    maxRewardValue = Math.max(0, Number(activeTierMeta.maxRewardValue) || 0);
  } else if (hasTestUnlock) {
    maxPicks = 1;
    maxRewardValue = Math.max(600, Number(sortedTiers[0]?.maxRewardValue) || 600);
  }

  const nextTier = sortedTiers.find((tier) => safeSubtotal < Number(tier.minSpend)) || null;
  const amountToNextTier = nextTier
    ? Math.max(0, Math.ceil(Number(nextTier.minSpend) - safeSubtotal))
    : 0;

  let progressPercent = 0;
  const tierCount = sortedTiers.length;
  if (tierCount > 0 && safeSubtotal > 0) {
    const segmentSpan = 100 / tierCount;
    const highestThreshold = Number(sortedTiers[tierCount - 1].minSpend);

    if (safeSubtotal >= highestThreshold) {
      progressPercent = 100;
    } else {
      let prevMin = 0;
      for (let i = 0; i < tierCount; i += 1) {
        const currMin = Number(sortedTiers[i].minSpend);
        if (safeSubtotal < currMin) {
          const range = Math.max(1, currMin - prevMin);
          const ratio = Math.max(0, Math.min(1, (safeSubtotal - prevMin) / range));
          progressPercent = Math.round((i * segmentSpan + ratio * segmentSpan) * 100) / 100;
          break;
        }
        prevMin = currMin;
      }
    }
  }

  const milestones = sortedTiers.map((tier, idx) => ({
    tier: Number(tier.tier),
    name: tier.name,
    label: tier.label,
    minSpend: Number(tier.minSpend),
    maxPicks: tier.maxPicks === null || tier.maxPicks === undefined ? null : Number(tier.maxPicks),
    maxRewardValue: Math.max(0, Number(tier.maxRewardValue) || 0),
    unlocked: safeSubtotal >= Number(tier.minSpend),
    positionPercent: tierCount > 0 ? Math.round(((idx + 1) / tierCount) * 10000) / 100 : 100,
    rewardSummary: tier.rewardSummary,
  }));

  return {
    paidSubtotal: safeSubtotal,
    activeTier,
    activeTierMeta,
    maxPicks,
    maxRewardValue,
    nextTier,
    amountToNextTier,
    progressPercent,
    milestones,
    hasTestUnlock,
  };
}

/**
 * Checks whether a free game is eligible for selection at the shopper's active tier or via test unlock.
 * @param {FreeGame|null|undefined} game - Free game candidate.
 * @param {number} activeTier - Shopper's active tier (0..3).
 * @param {string[]} [unlockedGameIds=[]] - Optional game IDs explicitly unlocked for instant testing.
 * @param {number|null} [maxRewardValue=null] - Optional tier value cap in NPR.
 * @returns {boolean} True when eligible.
 */
export function isGameEligibleForTier(
  game,
  activeTier,
  unlockedGameIds = [],
  maxRewardValue = null
) {
  if (!game) return false;
  if (Array.isArray(unlockedGameIds) && unlockedGameIds.includes(game.id)) {
    return true;
  }
  if (Number(activeTier) <= 0) return false;
  if (Number(game.tier) > Number(activeTier)) return false;
  if (maxRewardValue !== null && Number(maxRewardValue) > 0) {
    return Number(game.regularPrice) <= Number(maxRewardValue);
  }
  return true;
}

/**
 * Resolves the minimum NPR spend threshold required to unlock a specific game.
 * @param {FreeGame} game - Free game entity.
 * @param {FreeGameTierConfig[]} [tiers=[]] - Tier config array.
 * @returns {number} Minimum NPR spend threshold.
 */
export function getGameUnlockThreshold(game, tiers = []) {
  const match = tiers.find((t) => Number(t.tier) === Number(game?.tier));
  return match ? Number(match.minSpend) : 2500;
}

/**
 * Reconciles selected free games against current paidSubtotal, tier limits, and NPR value budgets.
 * Automatically removes ineligible higher-tier games, trims excess picks or over-budget items,
 * and builds a clear user-facing explanation message when adjustments occur.
 * @param {object} params - Reconciliation inputs.
 * @param {Array<FreeGame|string>} [params.selectedFreeGames=[]] - Current selections.
 * @param {number} params.paidSubtotal - Current paid merchandise subtotal in NPR.
 * @param {FreeGameTierConfig[]} [params.tiers=[]] - Tier config list.
 * @param {FreeGame[]} [params.catalogGames=[]] - Authoritative free games catalog.
 * @param {string[]} [params.unlockedGameIds=[]] - Optional test-unlocked game IDs.
 * @returns {{
 *   nextSelectedFreeGames: FreeGame[],
 *   removedGames: FreeGame[],
 *   adjustmentNotice: string,
 *   tierStatus: FreeGameTierStatus,
 * }} Reconciled selections and notification summary.
 */
export function reconcileSelectedFreeGames({
  selectedFreeGames = [],
  paidSubtotal = 0,
  tiers = [],
  catalogGames = [],
  unlockedGameIds = [],
}) {
  const tierStatus = evaluateFreeGameTier(paidSubtotal, tiers, unlockedGameIds);
  const catalogById = new Map(catalogGames.map((g) => [g.id, g]));

  // Normalize against catalog and deduplicate while preserving order
  const seenIds = new Set();
  const normalized = [];
  for (const entry of Array.isArray(selectedFreeGames) ? selectedFreeGames : []) {
    const id = typeof entry === 'string' ? entry : entry?.id;
    if (!id || seenIds.has(id)) continue;
    const canonical = catalogById.get(id);
    if (!canonical) continue;
    seenIds.add(id);
    normalized.push(canonical);
  }

  const ineligibleByTier = [];
  const tierEligible = [];

  for (const game of normalized) {
    if (
      isGameEligibleForTier(
        game,
        tierStatus.activeTier,
        unlockedGameIds,
        tierStatus.maxRewardValue || null
      )
    ) {
      tierEligible.push(game);
    } else {
      ineligibleByTier.push(game);
    }
  }

  let afterPickLimit = tierEligible;
  const trimmedForLimit = [];

  if (tierStatus.maxPicks !== null && tierEligible.length > tierStatus.maxPicks) {
    const ranked = tierEligible
      .map((game, index) => ({ game, index }))
      .sort(
        (a, b) =>
          Number(b.game.tier) - Number(a.game.tier) ||
          Number(b.game.regularPrice) - Number(a.game.regularPrice) ||
          a.index - b.index
      );

    const keepIds = new Set(ranked.slice(0, tierStatus.maxPicks).map((entry) => entry.game.id));
    afterPickLimit = tierEligible.filter((game) => keepIds.has(game.id));
    for (const game of tierEligible) {
      if (!keepIds.has(game.id)) {
        trimmedForLimit.push(game);
      }
    }
  }

  let nextSelectedFreeGames = afterPickLimit;
  const trimmedForBudget = [];

  if (
    tierStatus.maxRewardValue > 0 &&
    calculateFreeGamesValue(afterPickLimit) > tierStatus.maxRewardValue
  ) {
    const rankedByValue = afterPickLimit
      .map((game, index) => ({ game, index }))
      .sort(
        (a, b) =>
          Number(b.game.tier) - Number(a.game.tier) ||
          Number(b.game.regularPrice) - Number(a.game.regularPrice) ||
          a.index - b.index
      );

    let runningValue = 0;
    const keepBudgetIds = new Set();
    for (const entry of rankedByValue) {
      const price = Math.max(0, Number(entry.game.regularPrice) || 0);
      if (runningValue + price <= tierStatus.maxRewardValue) {
        keepBudgetIds.add(entry.game.id);
        runningValue += price;
      }
    }

    nextSelectedFreeGames = afterPickLimit.filter((game) => keepBudgetIds.has(game.id));
    for (const game of afterPickLimit) {
      if (!keepBudgetIds.has(game.id)) {
        trimmedForBudget.push(game);
      }
    }
  }

  const removedGames = [...ineligibleByTier, ...trimmedForLimit, ...trimmedForBudget];
  let adjustmentNotice = '';

  if (removedGames.length > 0) {
    const removedTitles = removedGames.map((g) => g.title).join(', ');
    const sortedTiers = sortTiersAscending(tiers);
    const tier1Min = Number(sortedTiers[0]?.minSpend || 2500);

    if (tierStatus.activeTier === 0) {
      const gap = Math.max(0, tier1Min - tierStatus.paidSubtotal);
      adjustmentNotice = `Cart subtotal dropped below ${formatPrice(tier1Min)}. Removed free game (${removedTitles}) — add ${formatPrice(gap)} more to unlock a free game again.`;
    } else if (ineligibleByTier.length > 0) {
      const highestRemovedTier = Math.max(...ineligibleByTier.map((g) => Number(g.tier)));
      const droppedThreshold =
        sortedTiers.find((t) => Number(t.tier) === highestRemovedTier)?.minSpend || 5000;
      adjustmentNotice = `Cart subtotal dropped below ${formatPrice(droppedThreshold)}. Removed ${removedTitles} to match your Tier ${tierStatus.activeTier} reward eligibility.`;
    } else if (trimmedForLimit.length > 0) {
      adjustmentNotice = `Cart subtotal moved to Tier ${tierStatus.activeTier} (${tierStatus.maxPicks} free game limit up to ${formatPrice(tierStatus.maxRewardValue)}). Removed ${removedTitles} to match the updated limit.`;
    } else {
      adjustmentNotice = `Cart subtotal moved to Tier ${tierStatus.activeTier} (${formatPrice(tierStatus.maxRewardValue)} free game budget). Removed ${removedTitles} to stay within your updated budget.`;
    }
  }

  return {
    nextSelectedFreeGames,
    removedGames,
    adjustmentNotice,
    tierStatus,
  };
}

/**
 * Selects or swaps a free game within active tier rules, preventing duplicates and enforcing pick & budget caps.
 * @param {object} params - Selection parameters.
 * @param {FreeGame[]} [params.selectedFreeGames=[]] - Current claimed free games.
 * @param {FreeGame} params.game - Target free game to claim/swap in.
 * @param {FreeGameTierStatus} params.tierStatus - Current tier status snapshot.
 * @param {string|null} [params.swapGameId=null] - Explicit existing game ID to replace.
 * @param {string[]} [params.unlockedGameIds=[]] - Optional test-unlocked game IDs.
 * @returns {{
 *   ok: boolean,
 *   reason?: 'locked'|'duplicate'|'swap-target-missing'|'limit-reached'|'budget-exceeded',
 *   overBudgetBy?: number,
 *   action?: 'added'|'swapped',
 *   replacedGame?: FreeGame|null,
 *   nextSelectedFreeGames: FreeGame[],
 * }} Selection result.
 */
export function selectFreeGameInList({
  selectedFreeGames = [],
  game,
  tierStatus,
  swapGameId = null,
  unlockedGameIds = [],
}) {
  const maxRewardValue = Math.max(0, Number(tierStatus?.maxRewardValue) || 0);
  const maxPicks =
    tierStatus?.maxPicks === null || tierStatus?.maxPicks === undefined
      ? null
      : Number(tierStatus.maxPicks);
  const isTestGame = Array.isArray(unlockedGameIds) && unlockedGameIds.includes(game?.id);

  if (
    !game ||
    !isGameEligibleForTier(
      game,
      tierStatus?.activeTier || 0,
      unlockedGameIds,
      maxRewardValue || null
    )
  ) {
    return {
      ok: false,
      reason: 'locked',
      nextSelectedFreeGames: selectedFreeGames,
    };
  }

  if (selectedFreeGames.some((item) => item.id === game.id)) {
    return {
      ok: false,
      reason: 'duplicate',
      nextSelectedFreeGames: selectedFreeGames,
    };
  }

  const gamePrice = Math.max(0, Number(game.regularPrice) || 0);

  if (swapGameId) {
    const swapIndex = selectedFreeGames.findIndex((item) => item.id === swapGameId);
    if (swapIndex < 0) {
      return {
        ok: false,
        reason: 'swap-target-missing',
        nextSelectedFreeGames: selectedFreeGames,
      };
    }
    const replacedGame = selectedFreeGames[swapIndex];
    const nextSelectedFreeGames = selectedFreeGames.map((item, idx) =>
      idx === swapIndex ? game : item
    );
    const nextTotalValue = calculateFreeGamesValue(nextSelectedFreeGames);

    if (!isTestGame && maxRewardValue > 0 && nextTotalValue > maxRewardValue) {
      return {
        ok: false,
        reason: 'budget-exceeded',
        overBudgetBy: nextTotalValue - maxRewardValue,
        nextSelectedFreeGames: selectedFreeGames,
      };
    }

    return {
      ok: true,
      action: 'swapped',
      replacedGame,
      nextSelectedFreeGames,
    };
  }

  if (maxPicks === 1 && selectedFreeGames.length === 1) {
    if (!isTestGame && maxRewardValue > 0 && gamePrice > maxRewardValue) {
      return {
        ok: false,
        reason: 'budget-exceeded',
        overBudgetBy: gamePrice - maxRewardValue,
        nextSelectedFreeGames: selectedFreeGames,
      };
    }
    return {
      ok: true,
      action: 'swapped',
      replacedGame: selectedFreeGames[0],
      nextSelectedFreeGames: [game],
    };
  }

  if (maxPicks !== null && selectedFreeGames.length >= maxPicks) {
    return {
      ok: false,
      reason: 'limit-reached',
      nextSelectedFreeGames: selectedFreeGames,
    };
  }

  const usedValue = calculateFreeGamesValue(selectedFreeGames);
  if (!isTestGame && maxRewardValue > 0 && usedValue + gamePrice > maxRewardValue) {
    return {
      ok: false,
      reason: 'budget-exceeded',
      overBudgetBy: usedValue + gamePrice - maxRewardValue,
      nextSelectedFreeGames: selectedFreeGames,
    };
  }

  return {
    ok: true,
    action: 'added',
    replacedGame: null,
    nextSelectedFreeGames: [...selectedFreeGames, game],
  };
}
