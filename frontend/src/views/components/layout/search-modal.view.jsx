/**
 * @file src/views/components/layout/search-modal.view.jsx
 * @description Always-mounted instant search modal with focus trap, scale entrance/exit, keyboard navigation, and gliding active row highlight.
 * @layer View
 * @usedBy MainLayout.
 */

import { CornerDownLeft, Search, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTE_PATHS, buildProductRoute } from '../../../constants/route-paths.constant.js';
import {
  useSearchController,
  useSearchKeyboardShortcuts,
} from '../../../controllers/search.controller.js';
import { useDialogA11y } from '../../../controllers/use-dialog-a11y.controller.js';
import { getProductImage } from '../../../models/product.model.js';
import { formatPrice } from '../../../utils/format-price.util.js';
import { ProductVisual } from '../common/product-visual.view.jsx';

/**
 * Renders the always-mounted global instant search dialog with gliding active-row highlight.
 * @returns {JSX.Element} Search modal overlay.
 */
export function SearchModal() {
  useSearchKeyboardShortcuts();

  const navigate = useNavigate();
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const highlightRef = useRef(null);
  const rowRefs = useRef([]);

  const isOpen = useSearchController((s) => s.isOpen);
  const query = useSearchController((s) => s.query);
  const results = useSearchController((s) => s.results);
  const activeIndex = useSearchController((s) => s.activeIndex);
  const closeSearch = useSearchController((s) => s.closeSearch);
  const setQuery = useSearchController((s) => s.setQuery);
  const setActiveIndex = useSearchController((s) => s.setActiveIndex);

  useDialogA11y({
    isOpen,
    overlayRef,
    panelRef,
    onClose: closeSearch,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    rowRefs.current = rowRefs.current.slice(0, results.length);
  }, [results.length]);

  useLayoutEffect(() => {
    const highlightEl = highlightRef.current;
    const activeRow = rowRefs.current[activeIndex];
    if (!isOpen || !highlightEl || !activeRow) {
      if (highlightEl) highlightEl.style.opacity = '0';
      return;
    }

    highlightEl.style.height = `${activeRow.offsetHeight}px`;
    highlightEl.style.transform = `translateY(${activeRow.offsetTop}px)`;
    highlightEl.style.opacity = '1';
  }, [isOpen, activeIndex, results]);

  const handleSelectProduct = (product) => {
    closeSearch();
    navigate(buildProductRoute(product.categorySlug, product.slug));
  };

  const handleViewAllResults = () => {
    closeSearch();
    navigate(`${ROUTE_PATHS.PRODUCTS}?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 ${
        isOpen
          ? 'pointer-events-auto opacity-100 backdrop-blur-sm'
          : 'pointer-events-none opacity-0'
      }`}
      style={{
        visibility: isOpen ? 'visible' : 'hidden',
        transition: isOpen
          ? 'opacity var(--dur-medium) var(--ease-out), visibility 0s linear 0s'
          : 'opacity 220ms var(--ease-in), visibility 0s linear 220ms',
      }}
      role="dialog"
      aria-modal={isOpen ? 'true' : undefined}
      aria-hidden={!isOpen}
      aria-label="Search store products"
      onClick={closeSearch}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`dt-card w-full max-w-2xl overflow-hidden shadow-2xl ${
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        style={{
          transition: isOpen
            ? 'transform var(--dur-medium) var(--ease-out), opacity var(--dur-medium) var(--ease-out)'
            : 'transform 220ms var(--ease-in), opacity 220ms var(--ease-in)',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search keyboards, mice, monitors, brands, SKU..."
            aria-label="Search products"
            className="w-full bg-transparent text-base text-text placeholder:text-text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="rounded-control p-1.5 text-text-muted hover:bg-surface-2 hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          <div className="mb-2 flex items-center justify-between px-2 text-xs text-text-muted">
            <span>{query.trim() ? `Matches for "${query.trim()}"` : 'Popular & New Gear'}</span>
            <span className="hidden font-mono sm:inline">↑↓ Navigate · Enter Open · Esc Close</span>
          </div>

          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-text">No gear matched "{query}"</p>
              <p className="mt-1 text-xs text-text-muted">
                Try searching for Ajazz, Logitech, Keyboard, Mouse, or Monitor.
              </p>
            </div>
          ) : (
            <ul role="listbox" aria-label="Search results" className="relative space-y-1">
              {/* Single GPU-gliding highlight behind the active result */}
              <div
                ref={highlightRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 top-0 z-0 rounded-control bg-primary/15 ring-1 ring-primary/40 transition-[transform,opacity] duration-150 ease-[var(--ease-out)]"
                style={{ opacity: 0 }}
              />
              {results.map((product, index) => {
                const isActive = index === activeIndex;
                return (
                  <li
                    key={product.id}
                    ref={(el) => {
                      rowRefs.current[index] = el;
                    }}
                    role="option"
                    aria-selected={isActive}
                    className="relative z-10"
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => handleSelectProduct(product)}
                      className="flex w-full items-center gap-3 rounded-control p-2.5 text-left"
                    >
                      <ProductVisual
                        visualTheme={product.visualTheme}
                        categorySlug={product.categorySlug}
                        brand={product.brand}
                        image={getProductImage(product)}
                        alt={product.name}
                        className="h-12 w-16 shrink-0 rounded-lg border border-border"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text">{product.name}</p>
                        <p className="truncate text-xs text-text-muted">
                          {product.brand} · {product.category}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-sm font-semibold text-text">
                          {formatPrice(product.price)}
                        </span>
                        {isActive && (
                          <span className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-signal-text">
                            Open <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {query.trim() && (
          <div className="border-t border-border bg-surface-2/60 px-4 py-2.5 text-right">
            <button
              type="button"
              onClick={handleViewAllResults}
              className="dt-link-pill px-3 py-1 text-xs text-primary-text"
            >
              View all results in All Gear →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
