/**
 * @file src/views/pages/product-listing.page.jsx
 * @description Product catalog listing page supporting /products, /brands/:brand, and /:category with URL-synced filters, sort, skeletons, and mobile filter sheet.
 * @layer View
 * @usedBy AppRoutes.
 */

import { ChevronRight, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ROUTE_PATHS } from '../../constants/route-paths.constant.js';
import { useProductFilterController } from '../../controllers/product-filter.controller.js';
import { useProductListController } from '../../controllers/product-list.controller.js';
import { ErrorRetry } from '../components/common/error-retry.view.jsx';
import { ProductGridSkeleton } from '../components/common/skeleton.view.jsx';
import { BrandPills } from '../components/listing/brand-pills.view.jsx';
import { EmptyResults } from '../components/listing/empty-results.view.jsx';
import { FilterSidebar } from '../components/listing/filter-sidebar.view.jsx';
import { MobileFilterSheet } from '../components/listing/mobile-filter-sheet.view.jsx';
import { SortDropdown } from '../components/listing/sort-dropdown.view.jsx';
import { ProductCard } from '../components/product/product-card.view.jsx';
import { FreeGamesPromoBanner } from '../components/promo/free-games-promo-banner.view.jsx';
import { NotFoundPage } from './not-found.page.jsx';

/**
 * Renders All Gear, Category-scoped, or Brand-scoped product catalog views.
 * @returns {JSX.Element} Product listing page.
 */
export function ProductListingPage() {
  const { category: routeCategorySlug, brand: routeBrandSlug } = useParams();
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const { products, categories, brands, isLoading, error, retry } = useProductListController();

  const activeCategoryMeta = routeCategorySlug
    ? categories.find((c) => c.slug === routeCategorySlug)
    : null;
  const activeBrandMeta = routeBrandSlug
    ? brands.find((b) => b.slug === decodeURIComponent(routeBrandSlug).toLowerCase())
    : null;

  const {
    filters,
    filteredProducts,
    activeFilterCount,
    toggleFilterValue,
    selectQuickBrand,
    setSort,
    clearFilters,
    clearFilterKey,
  } = useProductFilterController(products, {
    fixedCategorySlug: activeCategoryMeta?.slug || '',
    fixedBrandSlug: activeBrandMeta?.slug || '',
  });

  const pageTitle = activeCategoryMeta
    ? activeCategoryMeta.name
    : activeBrandMeta
      ? `${activeBrandMeta.name} Gear`
      : 'All Gear';

  const pageSubtitle = activeCategoryMeta
    ? activeCategoryMeta.description
    : activeBrandMeta
      ? activeBrandMeta.tagline
      : 'Shop authentic mechanical keyboards, esports mice, monitors, controllers, and PC accessories in NPR.';

  // If user hits an unknown top-level /:category or /brands/:brand slug, render 404
  if ((routeCategorySlug && !activeCategoryMeta) || (routeBrandSlug && !activeBrandMeta)) {
    return <NotFoundPage />;
  }

  const filterSidebarProps = {
    filters,
    brands,
    categories,
    hideCategories: Boolean(activeCategoryMeta),
    hideBrands: Boolean(activeBrandMeta),
    onToggleFilter: toggleFilterValue,
    onClearFilters: clearFilters,
    activeFilterCount,
  };

  return (
    <div className="dt-container py-8 md:py-12">
      {/* Upgraded Atmospheric Header Banner */}
      <div
        data-scroll-band
        data-spotlight
        className="dt-card dt-spotlight-surface relative mb-8 overflow-hidden p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="dt-brand-gradient pointer-events-none absolute inset-x-0 top-0 h-1 opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-primary/15 blur-2xl"
        />

        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs">
              <Link
                to={ROUTE_PATHS.HOME}
                className="dt-link-pill -ml-3 px-3 py-1 text-xs text-text-muted"
              >
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
              <span className="rounded-pill border border-border bg-surface-2 px-3 py-1 font-medium text-text">
                {pageTitle}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary-text">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {activeCategoryMeta
                  ? 'Category Showcase'
                  : activeBrandMeta
                    ? 'Official Brand Lineup'
                    : 'Curated Hardware Catalog'}
              </span>
              {!isLoading && (
                <span className="rounded-pill border border-border bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] text-text-muted">
                  {filteredProducts.length} items ready
                </span>
              )}
            </div>

            <h1
              data-scroll-heading
              className="font-heading text-3xl font-bold tracking-tight text-text md:text-5xl"
            >
              {pageTitle}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-text-muted md:text-base">
              {pageSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-text-muted md:justify-end">
            <span className="rounded-pill border border-border bg-surface-2 px-3 py-1.5 font-medium">
              1-Year Warranty
            </span>
            <span className="rounded-pill border border-border bg-surface-2 px-3 py-1.5 font-medium">
              All Prices in NPR
            </span>
          </div>
        </div>
      </div>

      {/* Storefront Tiered Free Games Promo Strip */}
      <FreeGamesPromoBanner variant="shop" />

      {/* Main Layout: Scrollable Desktop Sidebar + Controls & Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div
            data-lenis-prevent
            className="dt-card dt-thin-scroll sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto p-5"
          >
            <FilterSidebar {...filterSidebarProps} />
          </div>
        </aside>

        <div className="min-w-0 space-y-6 lg:col-span-9">
          {/* Quick Brand Pills (hidden when already locked to a brand route) */}
          {!activeBrandMeta && (
            <BrandPills
              brands={brands}
              selectedBrands={filters.brands}
              onSelectBrand={selectQuickBrand}
            />
          )}

          {/* Top Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-control border border-border bg-surface px-3.5 text-sm font-medium text-text lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>

              <p className="text-sm text-text-muted">
                Showing{' '}
                <span className="font-mono font-semibold text-text">{filteredProducts.length}</span>{' '}
                products
                {filters.query && (
                  <span>
                    {' '}
                    for "<span className="text-signal-text">{filters.query}</span>"
                  </span>
                )}
              </p>
            </div>

            <SortDropdown value={filters.sort} onChange={setSort} />
          </div>

          {/* Product Grid / States */}
          {isLoading ? (
            <ProductGridSkeleton
              count={6}
              columnsClass="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
            />
          ) : error ? (
            <div className="dt-hero-rise">
              <ErrorRetry message={error} onRetry={retry} />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="dt-hero-rise">
              <EmptyResults
                onClearFilters={clearFilters}
                onClearFilterKey={clearFilterKey}
                activeCategoryMeta={activeCategoryMeta}
                activeBrandMeta={activeBrandMeta}
                filters={filters}
                brands={brands}
                categories={categories}
                allProducts={products}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <div key={product.id} data-scroll-card className="h-full">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <MobileFilterSheet
        isOpen={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        resultCount={filteredProducts.length}
        filterProps={filterSidebarProps}
      />
    </div>
  );
}
