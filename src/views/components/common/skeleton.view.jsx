/**
 * @file src/views/components/common/skeleton.view.jsx
 * @description Shimmering skeleton loaders with branded loading header for product cards and detail pages.
 * @layer View
 * @usedBy NewArrivalsSection, ProductListingPage, ProductDetailPage, and AccountOrdersPage.
 */

import { GameDealsLogo, GameDealsText } from './gamedeals-logo.view.jsx';

/**
 * Renders a single product card skeleton placeholder.
 * @returns {JSX.Element} Skeleton card matching ProductCard proportions.
 */
export function ProductCardSkeleton() {
  return (
    <div className="dt-card flex flex-col overflow-hidden" aria-hidden="true">
      <div className="dt-skeleton aspect-[5/4] w-full border-b border-border/70" />
      <div className="space-y-2.5 p-4">
        <div className="dt-skeleton h-3 w-24 rounded" />
        <div className="dt-skeleton h-5 w-4/5 rounded" />
        <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
          <div className="dt-skeleton h-5 w-24 rounded" />
          <div className="dt-skeleton h-9 w-16 rounded-control" />
        </div>
      </div>
    </div>
  );
}

/**
 * Renders a responsive grid of product card skeletons.
 * @param {{ count?: number, columnsClass?: string }} props - Grid configuration.
 * @returns {JSX.Element} Skeleton grid container.
 */
export function ProductGridSkeleton({
  count = 4,
  columnsClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}) {
  return (
    <div className="space-y-4" role="status" aria-label="Loading products">
      <div className="inline-flex items-center gap-2 text-xs text-text-muted">
        <GameDealsLogo variant="icon" size="sm" />
        <span>
          Loading <GameDealsText /> catalog...
        </span>
      </div>
      <div className={`grid gap-6 ${columnsClass}`}>
        {Array.from({ length: count }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

/**
 * Renders a full-page product detail skeleton layout.
 * @returns {JSX.Element} Product detail placeholder.
 */
export function ProductDetailSkeleton() {
  return (
    <div className="dt-container space-y-6 py-8" role="status" aria-label="Loading product details">
      <div className="inline-flex items-center gap-2 text-xs text-text-muted">
        <GameDealsLogo variant="icon" size="sm" />
        <span>
          Loading <GameDealsText /> product specs...
        </span>
      </div>
      <div className="dt-skeleton h-4 w-56 rounded" />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="dt-skeleton aspect-square w-full rounded-card" />
        <div className="space-y-4">
          <div className="dt-skeleton h-5 w-32 rounded-pill" />
          <div className="dt-skeleton h-10 w-3/4 rounded" />
          <div className="dt-skeleton h-8 w-40 rounded" />
          <div className="dt-skeleton h-24 w-full rounded-card" />
          <div className="dt-skeleton h-12 w-full rounded-control" />
        </div>
      </div>
    </div>
  );
}
