/**
 * @file src/views/components/sections/festival-promo.section.jsx
 * @description Seasonal Nepal festival deals (Dashain/Tihar upgrade spotlight) and Mouse & Mats combo cards.
 * @layer View
 * @usedBy HomePage.
 */

import { ArrowRight, Mouse, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS, buildCategoryRoute } from '../../../constants/route-paths.constant.js';
import { Button } from '../common/button.view.jsx';

/**
 * Renders the Festival Deals and Mouse & Mats dual promo spotlight cards.
 * @returns {JSX.Element} Promo section.
 */
export function FestivalPromoSection() {
  return (
    <section className="py-10">
      <div className="dt-container grid gap-6 md:grid-cols-2">
        {/* Dashain / Tihar Festival Upgrade Deals (Ember Deal Highlight) */}
        <div
          data-scroll-card
          data-spotlight
          className="dt-card dt-spotlight-surface relative h-full overflow-hidden border-accent/30 p-6 sm:p-8 hover:shadow-ember-glow"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full opacity-25"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 122, 69, 0.55) 0%, rgba(124, 92, 255, 0.2) 50%, transparent 72%)',
            }}
          />
          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-accent/40 bg-accent/15 px-3 py-1 text-xs font-semibold text-accent-text">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Dashain & Tihar Setup Deals
              </span>
              <h3 data-scroll-heading className="font-heading text-2xl font-bold text-text">
                Upgrade Your Rig This Festive Season
              </h3>
              <p className="text-sm text-text-muted">
                Save up to 15% on curated mechanical keyboards, QHD displays, and desk audio with
                fast Kathmandu Valley delivery and mock coupon{' '}
                <code className="font-mono text-accent-text">HEX10</code>.
              </p>
            </div>
            <div>
              <Link to={ROUTE_PATHS.PRODUCTS}>
                <Button variant="accent">
                  Shop Festive Deals
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Mouse & Mats Combo Spotlight (Signal Cyan Highlight) */}
        <div
          data-scroll-card
          data-spotlight
          className="dt-card dt-spotlight-surface relative h-full overflow-hidden p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 rounded-full opacity-25"
            style={{
              background:
                'radial-gradient(circle, rgba(34, 211, 238, 0.45) 0%, rgba(124, 92, 255, 0.16) 50%, transparent 72%)',
            }}
          />
          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-signal/40 bg-signal/15 px-3 py-1 text-xs font-semibold text-signal-text">
                <Mouse className="h-3.5 w-3.5" aria-hidden="true" />
                Mouse & Mats
              </span>
              <h3 data-scroll-heading className="font-heading text-2xl font-bold text-text">
                Featherlight Aim Meets Micro-Woven Glide
              </h3>
              <p className="text-sm text-text-muted">
                Pair PAW3395 wireless esports mice with 4mm–6mm control desk mats for predictable
                stopping power in VALORANT, CS2, and creative timelines.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={buildCategoryRoute('mouse')}>
                <Button variant="secondary">Explore Mice</Button>
              </Link>
              <Link to={buildCategoryRoute('mousepads')}>
                <Button variant="ghost">Browse Mousepads →</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
