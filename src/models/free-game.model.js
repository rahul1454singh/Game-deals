/**
 * @file src/models/free-game.model.js
 * @description Free Games tier thresholds, eligibility evaluation, progress bar calculation, and cart reconciliation pure business rules.
 * @layer Model
 * @usedBy FreeGamesService, CartController, FreeGamesMilestoneBarView, FreeGameModalView, and CheckoutPage.
 */

import { formatPrice } from '../utils/format-price.util.js';

/**
 * @typedef {object} FreeGameTierConfig
 * @property {number} tier - Tier level (1, 2, or 3).
 * @property {string} id - Tier identifier.
 * @property {string} name - Display tier name (e.g., "Tier 1").
 * @property {string} label - Short category label.
 * @property {number} minSpend - Minimum paid subtotal in NPR required to unlock this tier.
 * @property {number} maxPicks - Maximum number of free games allowed at this tier.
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
 * @property {string} coverImage - Local cover artwork path.
 * @property {string} [accentColor] - Theme accent hex color for resilient fallback cards.
 * @property {string} [description] - Short game blurb.
 */

/**
 * @typedef {object} FreeGameMilestone
 * @property {number} tier - Tier number (1..3).
 * @property {string} name - Tier label.
 * @property {number} minSpend - Threshold in NPR.
 * @property {number} maxPicks - Max picks unlocked at this milestone.
 * @property {boolean} unlocked - Whether paidSubtotal meets minSpend.
 * @property {number} positionPercent - Horizontal percentage marker (0..100) matching segmented bar.
 * @property {string} rewardSummary - Short reward text.
 */

/**
 * @typedef {object} FreeGameTierStatus
 * @property {number} paidSubtotal - Paid merchandise subtotal in NPR.
 * @property {0|1|2|3} activeTier - Active unlocked tier (0 when below Tier 1).
 * @property {FreeGameTierConfig|null} activeTierMeta - Active tier metadata or null.
 * @property {number} maxPicks - Maximum allowed free game picks (0, 1, or 2).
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
 * Evaluates active reward tier, pick allowance, next milestone gap, and segmented progress percentage.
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
  const tierMaxPicks = activeTierMeta ? Number(activeTierMeta.maxPicks) : 0;
  const maxPicks = Math.max(tierMaxPicks, hasTestUnlock ? 1 : 0);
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
    maxPicks: Number(tier.maxPicks),
    unlocked: safeSubtotal >= Number(tier.minSpend),
    positionPercent: tierCount > 0 ? Math.round(((idx + 1) / tierCount) * 10000) / 100 : 100,
    rewardSummary: tier.rewardSummary,
  }));

  return {
    paidSubtotal: safeSubtotal,
    activeTier,
    activeTierMeta,
    maxPicks,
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
 * @returns {boolean} True when eligible.
 */
export function isGameEligibleForTier(game, activeTier, unlockedGameIds = []) {
  if (!game) return false;
  if (Array.isArray(unlockedGameIds) && unlockedGameIds.includes(game.id)) {
    return true;
  }
  if (Number(activeTier) <= 0) return false;
  return Number(game.tier) <= Number(activeTier);
}

/**
 * Resolves the minimum NPR spend threshold required to unlock a specific game.
 * @param {FreeGame} game - Free game entity.
 * @param {FreeGameTierConfig[]} [tiers=[]] - Tier config array.
 * @returns {number} Minimum NPR spend threshold.
 */
export function getGameUnlockThreshold(game, tiers = []) {
  const match = tiers.find((t) => Number(t.tier) === Number(game?.tier));
  return match ? Number(match.minSpend) : 5000;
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
 * Reconciles selected free games against current paidSubtotal and tier limits.
 * Automatically removes ineligible higher-tier games, deduplicates, trims excess picks,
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
    if (isGameEligibleForTier(game, tierStatus.activeTier, unlockedGameIds)) {
      tierEligible.push(game);
    } else {
      ineligibleByTier.push(game);
    }
  }

  let nextSelectedFreeGames = tierEligible;
  const trimmedForLimit = [];

  if (tierEligible.length > tierStatus.maxPicks) {
    // Keep highest-tier picks first (preserving selection order on ties) so shopper keeps best unlocked gift
    const ranked = tierEligible
      .map((game, index) => ({ game, index }))
      .sort((a, b) => Number(b.game.tier) - Number(a.game.tier) || a.index - b.index);

    const keepIds = new Set(ranked.slice(0, tierStatus.maxPicks).map((entry) => entry.game.id));
    nextSelectedFreeGames = tierEligible.filter((game) => keepIds.has(game.id));
    for (const game of tierEligible) {
      if (!keepIds.has(game.id)) {
        trimmedForLimit.push(game);
      }
    }
  }

  const removedGames = [...ineligibleByTier, ...trimmedForLimit];
  let adjustmentNotice = '';

  if (removedGames.length > 0) {
    const removedTitles = removedGames.map((g) => g.title).join(', ');
    const sortedTiers = sortTiersAscending(tiers);
    const tier1Min = Number(sortedTiers[0]?.minSpend || 5000);

    if (tierStatus.activeTier === 0) {
      const gap = Math.max(0, tier1Min - tierStatus.paidSubtotal);
      adjustmentNotice = `Cart subtotal dropped below ${formatPrice(tier1Min)}. Removed free game (${removedTitles}) — add ${formatPrice(gap)} more to unlock a free game again.`;
    } else if (ineligibleByTier.length > 0) {
      const highestRemovedTier = Math.max(...ineligibleByTier.map((g) => Number(g.tier)));
      const droppedThreshold =
        sortedTiers.find((t) => Number(t.tier) === highestRemovedTier)?.minSpend || 15000;
      adjustmentNotice = `Cart subtotal dropped below ${formatPrice(droppedThreshold)}. Removed ${removedTitles} to match your Tier ${tierStatus.activeTier} reward eligibility.`;
    } else {
      adjustmentNotice = `Cart subtotal moved to Tier ${tierStatus.activeTier} (${tierStatus.maxPicks} free game limit). Removed ${removedTitles} to match the updated limit.`;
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
 * Selects or swaps a free game within active tier rules, preventing duplicates and enforcing pick limits.
 * @param {object} params - Selection parameters.
 * @param {FreeGame[]} [params.selectedFreeGames=[]] - Current claimed free games.
 * @param {FreeGame} params.game - Target free game to claim/swap in.
 * @param {FreeGameTierStatus} params.tierStatus - Current tier status snapshot.
 * @param {string|null} [params.swapGameId=null] - Explicit existing game ID to replace.
 * @param {string[]} [params.unlockedGameIds=[]] - Optional test-unlocked game IDs.
 * @returns {{
 *   ok: boolean,
 *   reason?: 'locked'|'duplicate'|'swap-target-missing'|'limit-reached',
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
  if (!game || !isGameEligibleForTier(game, tierStatus?.activeTier || 0, unlockedGameIds)) {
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
    return {
      ok: true,
      action: 'swapped',
      replacedGame,
      nextSelectedFreeGames,
    };
  }

  if (selectedFreeGames.length < tierStatus.maxPicks) {
    return {
      ok: true,
      action: 'added',
      replacedGame: null,
      nextSelectedFreeGames: [...selectedFreeGames, game],
    };
  }

  if (tierStatus.maxPicks === 1 && selectedFreeGames.length === 1) {
    return {
      ok: true,
      action: 'swapped',
      replacedGame: selectedFreeGames[0],
      nextSelectedFreeGames: [game],
    };
  }

  return {
    ok: false,
    reason: 'limit-reached',
    nextSelectedFreeGames: selectedFreeGames,
  };
}
