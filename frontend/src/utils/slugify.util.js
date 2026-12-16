/**
 * @file src/utils/slugify.util.js
 * @description Converts arbitrary strings into lowercase URL-safe slugs.
 * @layer Util
 * @usedBy ProductModel, CategoryModel, and routing helpers.
 */

/**
 * Generates a URL-safe kebab-case slug from input text.
 * @param {string} value - Raw text to slugify.
 * @returns {string} Lowercase alphanumeric kebab-case slug.
 */
export function slugify(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
