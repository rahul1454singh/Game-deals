/**
 * @file src/services/free-games.service.js
 * @description Service layer reading static Free Games tier/catalog JSON and persisting selected free gifts and test-unlock state in localStorage.
 * @layer Service
 * @usedBy CartController, FreeGamesPromoBannerView, FreeGamesMilestoneBarView, and FreeGameModalView.
 */

import { STORAGE_KEYS } from '../constants/app-config.constant.js';
import freeGamesData from '../data/freeGames.data.json';
import { reconcileSelectedFreeGames } from '../models/free-game.model.js';
import { readStorage, writeStorage } from './local-storage.service.js';

export const DEFAULT_TEST_UNLOCK_GAME_ID = 'game-hollow-knight';

/**
 * Returns the static free games tier configuration and catalog games synchronously.
 * @returns {{
 *   tiers: Array<import('../models/free-game.model.js').FreeGameTierConfig>,
 *   games: Array<import('../models/free-game.model.js').FreeGame>,
 * }} Free games catalog payload.
 */
export function getFreeGamesCatalogSync() {
  return {
    tiers: Array.isArray(freeGamesData?.tiers) ? freeGamesData.tiers : [],
    games: Array.isArray(freeGamesData?.games) ? freeGamesData.games : [],
  };
}

/**
 * Finds a single free game from the static catalog by ID.
 * @param {string} gameId - Free game ID.
 * @returns {import('../models/free-game.model.js').FreeGame|null} Matching game or null.
 */
export function getFreeGameByIdSync(gameId) {
  const { games } = getFreeGamesCatalogSync();
  return games.find((game) => game.id === gameId) || null;
}

/**
 * Reads persisted test-unlocked game IDs (defaults to empty array so NPR spend thresholds and locked coupons remain enforced by default).
 * @returns {string[]} Array of test-unlocked free game IDs.
 */
export function readPersistedTestUnlockedIds() {
  const stored = readStorage(STORAGE_KEYS.FREE_GAMES_TEST_UNLOCK, null);
  if (stored === null) {
    return [];
  }
  return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
}

/**
 * Persists test-unlocked free game IDs to localStorage.
 * @param {string[]} ids - Active test-unlocked game IDs.
 * @returns {boolean} True when persisted successfully.
 */
export function writePersistedTestUnlockedIds(ids) {
  return writeStorage(STORAGE_KEYS.FREE_GAMES_TEST_UNLOCK, ids);
}

/**
 * Reads persisted free game selections from localStorage and validates/reconciles them against current paidSubtotal and test unlocks.
 * @param {number} [paidSubtotal=0] - Initial paid merchandise subtotal in NPR.
 * @param {string[]} [unlockedGameIds=[]] - Active test-unlocked free game IDs.
 * @returns {Array<import('../models/free-game.model.js').FreeGame>} Validated free game selections.
 */
export function readPersistedFreeGames(paidSubtotal = 0, unlockedGameIds = []) {
  const stored = readStorage(STORAGE_KEYS.FREE_GAMES, []);
  const { tiers, games } = getFreeGamesCatalogSync();
  const { nextSelectedFreeGames } = reconcileSelectedFreeGames({
    selectedFreeGames: Array.isArray(stored) ? stored : [],
    paidSubtotal,
    tiers,
    catalogGames: games,
    unlockedGameIds,
  });
  return nextSelectedFreeGames;
}

/**
 * Persists claimed free games (stored cleanly as full validated game entries) to localStorage.
 * @param {Array<import('../models/free-game.model.js').FreeGame>} selectedFreeGames - Selected free games.
 * @returns {boolean} True when persisted successfully.
 */
export function writePersistedFreeGames(selectedFreeGames) {
  return writeStorage(STORAGE_KEYS.FREE_GAMES, selectedFreeGames);
}
