/**
 * @file src/services/local-storage.service.js
 * @description Safe browser localStorage wrapper with JSON serialization, fallback handling, and one-time legacy storage migration.
 * @layer Service
 * @usedBy AuthService, OrderService, CartController, and ThemeController.
 */

// Intentional legacy prefixes retained strictly for one-time localStorage migration to "gamedeals_*".
const LEGACY_KEY_MAP = [
  ['dopetech_theme_v1', 'gamedeals_theme_v1'],
  ['dopetech_cart_v1', 'gamedeals_cart_v1'],
  ['dopetech_auth_session_v1', 'gamedeals_auth_session_v1'],
  ['dopetech_orders_v1', 'gamedeals_orders_v1'],
  ['dopetech_users_v1', 'gamedeals_users_v1'],
  ['hexgear_theme_v1', 'gamedeals_theme_v1'],
  ['hexgear_cart_v1', 'gamedeals_cart_v1'],
  ['hexgear_auth_session_v1', 'gamedeals_auth_session_v1'],
  ['hexgear_orders_v1', 'gamedeals_orders_v1'],
  ['hexgear_users_v1', 'gamedeals_users_v1'],
];

/**
 * Migrates any existing legacy localStorage entries from prior brand prefixes into `gamedeals_*` keys once.
 * Preserves existing customer themes, carts, sessions, and orders without overwriting newer keys.
 * @returns {number} Count of keys migrated.
 */
export function migrateLegacyStorageKeys() {
  let migrated = 0;
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return 0;
    }
    for (const [legacyKey, nextKey] of LEGACY_KEY_MAP) {
      const hasNext = window.localStorage.getItem(nextKey) !== null;
      const legacyVal = window.localStorage.getItem(legacyKey);
      if (!hasNext && legacyVal !== null) {
        window.localStorage.setItem(nextKey, legacyVal);
        migrated += 1;
      }
      if (legacyVal !== null) {
        window.localStorage.removeItem(legacyKey);
      }
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return migrated;
}

migrateLegacyStorageKeys();

/**
 * Reads and parses a JSON value from localStorage safely.
 * @template T
 * @param {string} key - Storage key from STORAGE_KEYS.
 * @param {T} fallbackValue - Returned when key is missing or storage is unavailable.
 * @returns {T} Parsed storage value or fallback.
 */
export function readStorage(key, fallbackValue) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallbackValue;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallbackValue;
    }
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

/**
 * Serializes and writes a value to localStorage safely.
 * @param {string} key - Storage key from STORAGE_KEYS.
 * @param {unknown} value - JSON-serializable payload.
 * @returns {boolean} True when persisted successfully.
 */
export function writeStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes a key from localStorage safely.
 * @param {string} key - Storage key to delete.
 * @returns {void}
 */
export function removeStorage(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
