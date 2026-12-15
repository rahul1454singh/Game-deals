/**
 * @file src/controllers/search.controller.js
 * @description Zustand store and keyboard shortcut hook for the global instant Search Modal (/, Esc, arrows, Enter).
 * @layer Controller
 * @usedBy SearchModalView, SiteHeaderView, and MobileTabBarView.
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { create } from 'zustand';
import { buildProductRoute } from '../constants/route-paths.constant.js';
import { filterProducts } from '../models/product.model.js';
import { getProductsCatalogSync } from '../services/product.service.js';

const MAX_MODAL_RESULTS = 8;

/**
 * Computes instant matching products for a search query.
 * @param {string} query - Raw user search term.
 * @returns {Array<import('../models/product.model.js').Product>} Top matching products.
 */
function computeSearchResults(query) {
  const trimmed = query.trim();
  const catalog = getProductsCatalogSync();
  if (!trimmed) {
    return catalog.filter((p) => p.isNew || p.isTopGear).slice(0, MAX_MODAL_RESULTS);
  }
  return filterProducts(catalog, { query: trimmed }, []).slice(0, MAX_MODAL_RESULTS);
}

export const useSearchController = create((set, get) => ({
  isOpen: false,
  query: '',
  results: computeSearchResults(''),
  activeIndex: 0,

  /**
   * Opens the search modal and resets highlight index.
   * @returns {void}
   */
  openSearch: () =>
    set({
      isOpen: true,
      activeIndex: 0,
      results: computeSearchResults(get().query),
    }),

  /**
   * Closes the search modal.
   * @returns {void}
   */
  closeSearch: () => set({ isOpen: false }),

  /**
   * Updates search query and recalculates filtered results.
   * @param {string} nextQuery - Search input value.
   * @returns {void}
   */
  setQuery: (nextQuery) =>
    set({
      query: nextQuery,
      results: computeSearchResults(nextQuery),
      activeIndex: 0,
    }),

  /**
   * Moves active keyboard highlight index up or down safely within bounds.
   * @param {1|-1} delta - Direction offset.
   * @returns {void}
   */
  moveActiveIndex: (delta) => {
    const { results, activeIndex } = get();
    if (results.length === 0) return;
    const next = (activeIndex + delta + results.length) % results.length;
    set({ activeIndex: next });
  },

  /**
   * Sets active index directly (e.g., on mouse hover).
   * @param {number} index - Result row index.
   * @returns {void}
   */
  setActiveIndex: (index) => set({ activeIndex: index }),
}));

/**
 * Attaches global `/` shortcut and modal keyboard navigation (`Esc`, `ArrowUp`, `ArrowDown`, `Enter`).
 * @returns {void}
 */
export function useSearchKeyboardShortcuts() {
  const navigate = useNavigate();
  const isOpen = useSearchController((s) => s.isOpen);
  const openSearch = useSearchController((s) => s.openSearch);
  const closeSearch = useSearchController((s) => s.closeSearch);
  const moveActiveIndex = useSearchController((s) => s.moveActiveIndex);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const targetTag = event.target?.tagName?.toLowerCase() || '';
      const isTypingInInput =
        targetTag === 'input' || targetTag === 'textarea' || event.target?.isContentEditable;

      // Open search modal with `/` when not typing in an existing input field
      if (event.key === '/' && !isOpen && !isTypingInInput) {
        event.preventDefault();
        openSearch();
        return;
      }

      if (!isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeSearch();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        moveActiveIndex(1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        moveActiveIndex(-1);
      } else if (event.key === 'Enter') {
        const state = useSearchController.getState();
        const activeProduct = state.results[state.activeIndex];
        if (activeProduct) {
          event.preventDefault();
          closeSearch();
          navigate(buildProductRoute(activeProduct.categorySlug, activeProduct.slug));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, openSearch, closeSearch, moveActiveIndex, navigate]);
}
