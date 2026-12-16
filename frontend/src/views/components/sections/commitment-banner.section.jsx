/**
 * @file src/views/components/sections/commitment-banner.section.jsx
 * @description Five-pillar store commitment banner styled with GAME DEALS electric violet & cyan accent tokens.
 * @layer View
 * @usedBy HomePage.
 */

import { Banknote, Headphones, ShieldCheck, Truck, Verified } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../../constants/route-paths.constant.js';

const PILLARS = [
  {
    title: 'Genuine Products',
    description: 'Factory-sealed gear with verified model & switch specs.',
    Icon: Verified,
    to: ROUTE_PATHS.ABOUT,
  },
  {
    title: 'Fast Shipping',
    description: 'NPR 100 inside Valley; tracked courier across all 77 districts.',
    Icon: Truck,
    to: ROUTE_PATHS.SHIPPING,
  },
  {
    title: '1-Year Warranty',
    description: 'Coverage against manufacturing defects plus 24h DOA replacement.',
    Icon: ShieldCheck,
    to: ROUTE_PATHS.WARRANTY,
  },
  {
    title: 'Tech Support',
    description: 'Real peripheral advice on switches, sensors, and compatibility.',
    Icon: Headphones,
    to: ROUTE_PATHS.SUPPORT,
  },
  {
    title: 'Cash on Delivery',
    description: 'Pay on arrival in Valley; 10% advance before outside-valley dispatch.',
    Icon: Banknote,
    to: ROUTE_PATHS.PAYMENTS,
  },
];

/**
 * Renders GAME DEALS's 5-pillar commitment strip using primary/accent tokens.
 * @returns {JSX.Element} Commitment banner section.
 */
export function CommitmentBannerSection() {
  return (
    <section data-pause-offscreen className="py-12">
      <div className="dt-container">
        <div
          data-scroll-band
          data-spotlight
          className="dt-spotlight-surface relative overflow-hidden rounded-card border border-primary/35 bg-surface p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="dt-accent-sweep pointer-events-none absolute inset-x-0 top-0 h-1 dt-brand-gradient"
          />

          <div className="relative z-10 mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-signal-text">
                Our Commitment
              </p>
              <h2 data-scroll-heading className="mt-1 font-heading text-text">
                Your Gear. Backed Across Nepal.
              </h2>
            </div>
            <Link to={ROUTE_PATHS.WARRANTY} className="dt-link-pill -ml-3.5 text-primary-text">
              Read warranty & shipping terms →
            </Link>
          </div>

          <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PILLARS.map(({ title, description, Icon, to }) => (
              <div key={title} data-scroll-card>
                <Link
                  to={to}
                  className="group block h-full rounded-card border border-border bg-surface-2/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
                >
                  <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-control bg-primary/15 text-primary-text transition-colors group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-base font-semibold text-text">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">{description}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
