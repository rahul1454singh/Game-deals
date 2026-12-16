/**
 * @file backend/src/utils/slugify.util.js
 * @description URL-safe slug generator for brands, categories, and products.
 */

/**
 * Converts a display name into a lowercase hyphenated slug.
 * @param {string} value - Raw text input.
 * @returns {string} URL-safe slug string.
 */
export function slugify(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
