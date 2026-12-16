/**
 * @file src/services/free-games.service.js
 * @description Service layer syncing Free Games catalog from Express/MongoDB backend with static JSON fallback and localStorage selection persistence.
 * @layer Service
 * @usedBy CartController, FreeGamesPromoBannerView, FreeGamesMilestoneBarView, FreeGameModalView, and AdminPage.
 */

import { STORAGE_KEYS } from '../constants/app-config.constant.js';
import freeGamesData from '../data/freeGames.data.json';
import { reconcileSelectedFreeGames } from '../models/free-game.model.js';
import { apiRequest, shouldUseBackendApi } from './api.service.js';
import { readStorage, writeStorage } from './local-storage.service.js';

export const DEFAULT_TEST_UNLOCK_GAME_ID = 'game-hollow-knight';

let cachedTiers = Array.isArray(freeGamesData?.tiers) ? freeGamesData.tiers : [];
let cachedGames = Array.isArray(freeGamesData?.games) ? freeGamesData.games : [];
const freeGameListeners = new Set();

let freeGamesSyncInitialized = false;

function initFreeGamesCrossTabSync() {
  if (freeGamesSyncInitialized || typeof window === 'undefined') return;
  if (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test') return;
  freeGamesSyncInitialized = true;

  if (typeof window.BroadcastChannel === 'function') {
    try {
      const ch = new window.BroadcastChannel('gamedeals_catalog_sync');
      ch.onmessage = (event) => {
        if (event?.data?.scope === 'free-games') {
          syncFreeGamesFromBackend().catch(() => {});
        }
      };
    } catch {
      // Ignore BroadcastChannel errors
    }
  }

  window.addEventListener('storage', (event) => {
    if (event.key === 'gamedeals_catalog_sync_ts' && event.newValue?.includes('free-games')) {
      syncFreeGamesFromBackend().catch(() => {});
    }
  });
}

initFreeGamesCrossTabSync();

function notifyFreeGameListeners() {
  for (const listener of freeGameListeners) {
    try {
      listener();
    } catch {
      // Ignore individual subscriber errors
    }
  }
}

/**
 * Subscribes to live Free Games catalog updates.
 * @param {() => void} listener - Callback on catalog refresh.
 * @returns {() => void} Unsubscribe function.
 */
export function subscribeFreeGameUpdates(listener) {
  freeGameListeners.add(listener);
  return () => freeGameListeners.delete(listener);
}

/**
 * Updates cached Free Games list/tiers directly (used after Admin CRUD mutations).
 * @param {{ tiers?: Array<object>, games?: Array<object> }} payload - Updated catalog slices.
 * @returns {void}
 */
export function setFreeGamesCache(payload = {}) {
  if (Array.isArray(payload.tiers) && payload.tiers.length > 0) cachedTiers = payload.tiers;
  if (Array.isArray(payload.games)) cachedGames = payload.games;
  notifyFreeGameListeners();
}

/**
 * Fetches live Free Games tiers & catalog from `/api/free-games` when backend is online.
 * @returns {Promise<{ tiers: Array<object>, games: Array<object> }>} Synced catalog.
 */
export async function syncFreeGamesFromBackend() {
  if (!shouldUseBackendApi()) {
    return getFreeGamesCatalogSync();
  }

  try {
    const data = await apiRequest('/api/free-games');
    if (Array.isArray(data?.tiers) && data.tiers.length > 0) {
      cachedTiers = data.tiers;
    }
    if (Array.isArray(data?.games)) {
      cachedGames = data.games;
    }
    notifyFreeGameListeners();
  } catch {
    // Keep static JSON fallback when backend is offline/unconfigured
  }

  return getFreeGamesCatalogSync();
}

/**
 * Returns the free games tier configuration and catalog games synchronously.
 * @returns {{
 *   tiers: Array<import('../models/free-game.model.js').FreeGameTierConfig>,
 *   games: Array<import('../models/free-game.model.js').FreeGame>,
 * }} Free games catalog payload.
 */
export function getFreeGamesCatalogSync() {
  return {
    tiers: cachedTiers,
    games: cachedGames,
  };
}

/**
 * Finds a single free game from the catalog by ID.
 * @param {string} gameId - Free game ID.
 * @returns {import('../models/free-game.model.js').FreeGame|null} Matching game or null.
 */
export function getFreeGameByIdSync(gameId) {
  const { games } = getFreeGamesCatalogSync();
  return games.find((game) => game.id === gameId) || null;
}

/**
 * Reads persisted test-unlocked game IDs (defaults to empty array so NPR spend thresholds remain enforced by default).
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
 * Persists claimed free games to localStorage.
 * @param {Array<import('../models/free-game.model.js').FreeGame>} selectedFreeGames - Selected free games.
 * @returns {boolean} True when persisted successfully.
 */
export function writePersistedFreeGames(selectedFreeGames) {
  return writeStorage(STORAGE_KEYS.FREE_GAMES, selectedFreeGames);
}
