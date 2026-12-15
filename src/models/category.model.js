/**
 * @file src/models/category.model.js
 * @description Category and Brand domain @typedef definitions and menu grouping helpers.
 * @layer Model
 * @usedBy ProductService, CategoriesDropdownView, CategoriesPage, and FilterSidebarView.
 */

import { UI_LIMITS } from '../constants/app-config.constant.js';

/**
 * @typedef {object} Category
 * @property {string} id - Category identifier.
 * @property {string} slug - URL slug (e.g., "keyboard", "mouse").
 * @property {string} name - Display name (e.g., "Keyboard").
 * @property {string} iconName - Lucide icon key.
 * @property {string} description - Short tagline for category tile.
 * @property {boolean} isPrimary - True for first 14 mega-menu categories; false for the 6 overflow categories.
 */

/**
 * @typedef {object} Brand
 * @property {string} id - Brand identifier.
 * @property {string} slug - URL-safe brand slug.
 * @property {string} name - Display brand name.
 * @property {string} origin - Brand region/origin label.
 * @property {string} tagline - Short brand description.
 * @property {boolean} featured - Whether shown in marquee/spotlight.
 */

/**
 * Splits categories into primary mega-menu tiles and overflow categories ("More (6)").
 * @param {Category[]} categories - Full 20-category catalog.
 * @returns {{ primary: Category[], overflow: Category[] }} Grouped category arrays.
 */
export function partitionNavCategories(categories) {
  const primary = categories.slice(0, UI_LIMITS.PRIMARY_NAV_CATEGORIES_COUNT);
  const overflow = categories.slice(UI_LIMITS.PRIMARY_NAV_CATEGORIES_COUNT);
  return { primary, overflow };
}
