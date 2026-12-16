/**
 * @file src/views/components/sections/offers.section.jsx
 * @description Overclocked Offers promo banner and horizontal scrollable carousel of discounted product cards matching New Arrivals proportions.
 * @layer View
 * @usedBy HomePage.
 */

import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../../constants/route-paths.constant.js';
import { getProductSavings } from '../../../models/product.model.js';
import { Reveal } from '../common/reveal.view.jsx';
import { ProductCard } from '../product/product-card.view.jsx';

/**
 * Scrolls the Overclocked Offers strip smoothly left or right.
 * @param {import('react').MutableRefObject<HTMLElement|null>} trackRef - Carousel container ref.
 * @param {number} delta - Scroll pixel distance.
 * @returns {void}
 */
function scrollOffers(trackRef, delta) {
  const el = trackRef.current;
  if (!el) return;
  el.scrollBy({ left: delta, behavior: 'smooth' });
}

/**
 * Renders discounted Overclocked Offers deals in a clean horizontal shelf with desktop arrow buttons and mobile touch swipe.
 * @param {{ products: Array<import('../../../models/product.model.js').Product> }} props - Catalog products list.
 * @returns {JSX.Element} Overclocked Offers section.
 */
export function OffersSection({ products = [] }) {
  const trackRef = useRef(null);
  const discounted = products
    .filter((p) => (getProductSavings(p) > 0 || p.isDeal) && p.stock > 0)
    .slice(0, 12);

  return (
    <section id="overclocked-offers" className="py-12 md:py-16">
      <div className="dt-container space-y-6">
        <Reveal index={0}>
          <div
            data-scroll-band
            data-spotlight
            className="dt-card dt-spotlight-surface relative overflow-hidden border-accent/30 p-6 sm:p-8 shadow-ember-glow"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full opacity-25"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 122, 69, 0.55) 0%, rgba(124, 92, 255, 0.22) 48%, transparent 72%)',
              }}
            />
            <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-accent-text">
                  <Flame className="h-4 w-4 animate-pulse text-accent" aria-hidden="true" />
                  Overclocked Offers
                </div>
                <h2 data-scroll-heading className="font-heading text-text">
                  Limited-Time Setup Drops
                </h2>
                <p className="max-w-xl text-sm text-text-muted">
                  Instant NPR markdowns on Hall Effect keyboards, wireless mice, and studio
                  monitors.
                </p>
              </div>
              <Link
                to={ROUTE_PATHS.PRODUCTS}
                className="dt-link-pill shrink-0 self-start text-accent-text md:self-center"
              >
                Browse all deals →
              </Link>
            </div>
          </div>
        </Reveal>

        {discounted.length === 0 ? (
          <Reveal index={1}>
            <div className="dt-card p-10 text-center">
              <p className="font-heading text-lg font-semibold text-text">
                Thermal Throttled: we ran out of deals, check back soon
              </p>
              <p className="mt-1 text-sm text-text-muted">
                All regular stock remains available in All Gear.
              </p>
            </div>
          </Reveal>
        ) : (
          <Reveal index={1}>
            <div className="relative md:px-3">
              <button
                type="button"
                onClick={() => scrollOffers(trackRef, -480)}
                aria-label="Scroll offers left"
                className="hidden md:flex absolute -left-1 top-1/2 z-20 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-2 border-accent/70 bg-surface text-text shadow-[0_8px_20px_rgba(0,0,0,0.28)] transition-colors hover:border-accent hover:bg-accent hover:text-[#0B0D12] active:scale-95 dark:bg-surface-2 dark:text-white"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
              </button>

              <div
                ref={trackRef}
                className="dt-thin-scroll flex snap-x snap-proximity gap-4 overflow-x-auto scroll-smooth px-0 py-1 touch-pan-x md:px-2"
              >
                {discounted.map((product) => (
                  <div
                    key={product.id}
                    data-scroll-card
                    className="w-[220px] shrink-0 snap-start sm:w-[235px]"
                  >
                    <ProductCard product={product} isDealCard />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollOffers(trackRef, 480)}
                aria-label="Scroll offers right"
                className="hidden md:flex absolute -right-1 top-1/2 z-20 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-2 border-accent/70 bg-surface text-text shadow-[0_8px_20px_rgba(0,0,0,0.28)] transition-colors hover:border-accent hover:bg-accent hover:text-[#0B0D12] active:scale-95 dark:bg-surface-2 dark:text-white"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
