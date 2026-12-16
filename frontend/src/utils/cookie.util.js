/**
 * @file src/utils/cookie.util.js
 * @description Lightweight browser cookie helpers used to remember first-time vs returning visitor tour states across Admin and Storefront Game Promo sections.
 * @layer Util
 * @usedBy AdminPage, FreeGamesPromoBanner, and FreeGameModal.
 */

export const COOKIE_KEYS = Object.freeze({
  ADMIN_TOUR_DONE: 'gd_admin_tour_done',
  PROMO_TOUR_DONE: 'gd_promo_tour_done',
});

/**
 * Reads a cookie value by exact name cleanly.
 * @param {string} name - Cookie name.
 * @returns {string} Decoded cookie value or empty string.
 */
export function getCookie(name) {
  if (typeof document === 'undefined' || !name) return '';
  const encodedPrefix = `${encodeURIComponent(name)}=`;
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const part of cookies) {
    if (part.startsWith(encodedPrefix)) {
      try {
        return decodeURIComponent(part.slice(encodedPrefix.length));
      } catch {
        return part.slice(encodedPrefix.length);
      }
    }
  }
  return '';
}

/**
 * Persists a cookie on `/` with `SameSite=Lax`.
 * @param {string} name - Cookie name.
 * @param {string} value - Value to store.
 * @param {number} [days=365] - Lifetime in days.
 * @returns {void}
 */
export function setCookie(name, value, days = 365) {
  if (typeof document === 'undefined' || !name) return;
  const maxAge = Math.max(1, Math.round(days * 24 * 60 * 60));
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
}

/**
 * Clears a cookie by setting Max-Age=0.
 * @param {string} name - Cookie name.
 * @returns {void}
 */
export function deleteCookie(name) {
  if (typeof document === 'undefined' || !name) return;
  document.cookie = `${encodeURIComponent(name)}=; Max-Age=0; Path=/; SameSite=Lax`;
}
