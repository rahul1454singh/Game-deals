/**
 * @file src/views/components/sections/bento-grid.section.jsx
 * @description Bento feature grid linking to desk setups, switches/keyboards, headphones, mice, Instagram support, gear comparison, and hardware tester.
 * @layer View
 * @usedBy HomePage.
 */

import {
  Activity,
  ArrowUpRight,
  Cpu,
  GitCompareArrows,
  Headphones,
  Instagram,
  Layers,
  Mouse,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { STORE_INFO } from '../../../constants/app-config.constant.js';
import { ROUTE_PATHS, buildCategoryRoute } from '../../../constants/route-paths.constant.js';
import { Reveal } from '../common/reveal.view.jsx';

/**
 * Renders the asymmetric 7-tile Bento feature grid on the Home page.
 * @returns {JSX.Element} Bento grid section.
 */
export function BentoGridSection() {
  return (
    <section className="py-12 md:py-16">
      <div className="dt-container space-y-6">
        <Reveal index={0} className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary-text">
            Explore By Craft
          </p>
          <h2 className="font-heading text-text">Build, Compare & Test Every Component</h2>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-6">
          {/* 1. Desk Setups */}
          <Reveal index={0} className="md:col-span-3">
            <Link
              to={ROUTE_PATHS.PRODUCTS}
              className="dt-card dt-card-interactive group flex h-full flex-col justify-between p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-control bg-primary/15 text-primary-text">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal-text"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-6 space-y-1">
                <h3 className="font-heading text-xl font-bold text-text">Complete Desk Setups</h3>
                <p className="text-sm text-text-muted">
                  Monitors, gas-spring arms, desk lights, and coiled cables built for clean
                  ergonomics.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* 2. Compare Gear */}
          <Reveal index={1} className="md:col-span-3">
            <Link
              to={ROUTE_PATHS.COMPARE}
              className="dt-card dt-card-interactive group flex h-full flex-col justify-between p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-control bg-signal/15 text-signal-text">
                  <GitCompareArrows className="h-5 w-5" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal-text"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-6 space-y-1">
                <h3 className="font-heading text-xl font-bold text-text">
                  Compare Gear Side by Side
                </h3>
                <p className="text-sm text-text-muted">
                  Same category. Up to 3 products. Highlight differences and spot the best NPR
                  value.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* 3. Switches & Keyboards */}
          <Reveal index={0} className="md:col-span-2">
            <Link
              to={buildCategoryRoute('keyboard')}
              className="dt-card dt-card-interactive group flex h-full flex-col justify-between p-5"
            >
              <Cpu className="h-5 w-5 text-primary-text" aria-hidden="true" />
              <div className="mt-5 space-y-1">
                <h4 className="font-heading font-semibold text-text">Switches & Keyboards</h4>
                <p className="text-xs text-text-muted">
                  Magnetic Hall Effect, gasket 75%, and pre-lubed linear packs.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* 4. Headphones */}
          <Reveal index={1} className="md:col-span-2">
            <Link
              to={buildCategoryRoute('headphones')}
              className="dt-card dt-card-interactive group flex h-full flex-col justify-between p-5"
            >
              <Headphones className="h-5 w-5 text-signal-text" aria-hidden="true" />
              <div className="mt-5 space-y-1">
                <h4 className="font-heading font-semibold text-text">Headphones & Audio</h4>
                <p className="text-xs text-text-muted">
                  Low-latency esports headsets, ANC over-ears, and studio monitors.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* 5. Mouse Grip */}
          <Reveal index={2} className="md:col-span-2">
            <Link
              to={buildCategoryRoute('mouse')}
              className="dt-card dt-card-interactive group flex h-full flex-col justify-between p-5"
            >
              <Mouse className="h-5 w-5 text-success-text" aria-hidden="true" />
              <div className="mt-5 space-y-1">
                <h4 className="font-heading font-semibold text-text">Mouse Grip & Sensors</h4>
                <p className="text-xs text-text-muted">
                  Claw, palm, and fingertip shapes with PAW3395 & Focus Pro sensors.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* 6. Hardware Tester */}
          <Reveal index={0} className="md:col-span-4">
            <Link
              to={ROUTE_PATHS.HARDWARE_TESTER}
              className="dt-card dt-card-interactive group flex h-full flex-col justify-between border-primary/30 bg-primary/5 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-pill bg-primary/15 px-3 py-1 text-xs font-semibold text-primary-text">
                  <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  Free Browser Tool
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-primary-text transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-5 space-y-1">
                <h3 className="font-heading text-xl font-bold text-text">
                  Put Your Gear to the Test
                </h3>
                <p className="text-sm text-text-muted">
                  Verify every key switch, mouse polling rate (Hz), gamepad axes, and L/R stereo
                  channels online—no downloads required.
                </p>
              </div>
            </Link>
          </Reveal>

          {/* 7. Instagram Support */}
          <Reveal index={1} className="md:col-span-2">
            <a
              href={STORE_INFO.INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="dt-card dt-card-interactive group flex h-full flex-col justify-between p-6"
            >
              <div className="flex items-center justify-between">
                <Instagram className="h-5 w-5 text-signal-text" aria-hidden="true" />
                <ArrowUpRight
                  className="h-5 w-5 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal-text"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-5 space-y-1">
                <h4 className="font-heading font-semibold text-text">Instagram Tech Support</h4>
                <p className="text-xs text-text-muted">
                  DM {STORE_INFO.INSTAGRAM_HANDLE} for switch demos, compatibility help & custom
                  orders.
                </p>
              </div>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
