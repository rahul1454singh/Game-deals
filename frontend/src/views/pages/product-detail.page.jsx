/**
 * @file src/views/pages/product-detail.page.jsx
 * @description Product Detail Page (/:category/:slug) featuring zoom gallery, purchase panel, features, specs table, carousels, and customer reviews.
 * @layer View
 * @usedBy AppRoutes.
 */

import { Check, Package, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ROUTE_PATHS, buildCategoryRoute } from '../../constants/route-paths.constant.js';
import { useProductDetailController } from '../../controllers/product-detail.controller.js';
import { ErrorRetry } from '../components/common/error-retry.view.jsx';
import { ProductDetailSkeleton } from '../components/common/skeleton.view.jsx';
import { ImageZoomGallery } from '../components/product/image-zoom-gallery.view.jsx';
import { ProductCarousel } from '../components/product/product-carousel.view.jsx';
import { PurchasePanel } from '../components/product/purchase-panel.view.jsx';
import { ReviewList } from '../components/product/review-list.view.jsx';
import { SpecsTable } from '../components/product/specs-table.view.jsx';

/**
 * Renders the complete Product Detail Page.
 * @returns {JSX.Element} Product detail page view.
 */
export function ProductDetailPage() {
  const { category, slug } = useParams();
  const [searchParams] = useSearchParams();
  const preferredVariantId = searchParams.get('variant');
  const {
    product,
    reviews,
    reviewSummary,
    selectedVariant,
    availableStock,
    effectivePrice,
    quantity,
    keepExploring,
    moreToConsider,
    isLoading,
    error,
    selectVariant,
    updateQuantity,
    retry,
  } = useProductDetailController(slug, category || null, preferredVariantId);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (error) {
    return (
      <div className="dt-container py-12">
        <ErrorRetry message={error} onRetry={retry} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="dt-container py-16 text-center">
        <h1 className="font-heading text-3xl font-bold text-text">Product not found</h1>
        <p className="mt-2 text-sm text-text-muted">
          This gear item may have moved or is no longer listed.
        </p>
        <Link
          to={ROUTE_PATHS.PRODUCTS}
          className="mt-5 inline-flex min-h-[44px] items-center rounded-control bg-primary px-5 text-sm font-semibold text-white"
        >
          Browse All Gear
        </Link>
      </div>
    );
  }

  return (
    <div className="dt-container space-y-16 py-8 md:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
        <Link to={ROUTE_PATHS.HOME} className="hover:text-text">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to={buildCategoryRoute(product.categorySlug)} className="hover:text-text">
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text">{product.name}</span>
      </nav>

      {/* Above the fold: Gallery + Purchase Panel */}
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <ImageZoomGallery product={product} selectedVariant={selectedVariant} />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <PurchasePanel
            product={product}
            selectedVariant={selectedVariant}
            availableStock={availableStock}
            effectivePrice={effectivePrice}
            quantity={quantity}
            onSelectVariant={selectVariant}
            onUpdateQuantity={updateQuantity}
          />
        </div>
      </div>

      {/* Features & Details + Highlight */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div data-scroll-card className="space-y-4 lg:col-span-7">
          <h2 data-scroll-heading className="font-heading text-2xl font-bold text-text">
            {product.name} | Features & Details
          </h2>
          <p className="text-base leading-relaxed text-text-muted">{product.description}</p>

          <div className="space-y-2.5 pt-2">
            <h3 className="font-heading text-lg font-semibold text-text">About this item</h3>
            <ul className="space-y-2">
              {(product.highlights || product.keyFeatures || []).map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-text-muted">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div data-scroll-card className="space-y-4 lg:col-span-5">
          <div
            data-spotlight
            className="dt-card dt-spotlight-surface relative overflow-hidden border-primary/35 p-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-signal/20 blur-2xl"
            />
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-signal/15 px-3 py-1 text-xs font-semibold text-signal-text">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Setup Highlight
            </span>
            <h3 className="mt-3 font-heading text-xl font-bold text-text">
              {product.highlightTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">{product.highlightBody}</p>
          </div>

          {Array.isArray(product.inTheBox) && product.inTheBox.length > 0 && (
            <div className="dt-card p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text">
                  <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                  What&apos;s in the Box
                </span>
                <span className="inline-flex items-center gap-1 rounded-pill bg-success/10 px-2.5 py-0.5 text-[11px] font-medium text-success">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {product.warranty || '1 Year Official Warranty'}
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-text-muted">
                {product.inTheBox.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Specifications Table */}
      <section data-scroll-card className="space-y-4">
        <h2 data-scroll-heading className="font-heading text-2xl font-bold text-text">
          Technical Specifications
        </h2>
        <SpecsTable specs={product.specifications || product.specs} />
      </section>

      {/* Keep Exploring & More to consider Carousels */}
      <ProductCarousel
        title="Keep Exploring"
        subtitle={`More ${product.category.toLowerCase()} options from our catalog`}
        products={keepExploring}
      />

      <ProductCarousel
        title="More to consider"
        subtitle="Pair your setup with complementary peripherals"
        products={moreToConsider}
      />

      {/* Customer Reviews */}
      <section data-scroll-card className="space-y-5">
        <h2 data-scroll-heading className="font-heading text-2xl font-bold text-text">
          Customer reviews
        </h2>
        <ReviewList reviews={reviews} summary={reviewSummary} />
      </section>
    </div>
  );
}
