/**
 * @file src/views/components/common/info-page-shell.view.jsx
 * @description Shared editorial layout wrapper for support, policy, warranty, shipping, care, and legal pages.
 * @layer View
 * @usedBy SupportPage, ShippingPage, ReturnsPage, WarrantyPage, PaymentsPage, CarePage, AboutPage, PrivacyPage, and TermsPage.
 */

import { Link } from 'react-router-dom';
import { STORE_INFO } from '../../../constants/app-config.constant.js';
import { ROUTE_PATHS } from '../../../constants/route-paths.constant.js';
import { GameDealsCopy } from './gamedeals-logo.view.jsx';

/**
 * Renders a consistent breadcrumb, heading, structured sections, and support footer CTA.
 * @param {object} props - Shell props.
 * @param {string} props.title - Page H1 heading.
 * @param {string} props.subtitle - Lead summary paragraph.
 * @param {string} [props.eyebrow='GAME DEALS Info'] - Small uppercase label.
 * @param {Array<{ heading: string, body: string[] }>} props.sections - Editorial sections.
 * @param {import('react').ReactNode} [props.children] - Optional extra interactive or grid blocks.
 * @returns {JSX.Element} Editorial info layout.
 */
export function InfoPageShell({
  title,
  subtitle,
  eyebrow = 'GAME DEALS Info',
  sections = [],
  children = null,
}) {
  return (
    <div className="dt-container py-8 md:py-12">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="space-y-2 border-b border-border pb-6">
          <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
            <Link to={ROUTE_PATHS.HOME} className="hover:text-text">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-text">
              <GameDealsCopy text={title} />
            </span>
          </nav>
          <p className="text-xs font-semibold uppercase tracking-widest text-signal-text">
            <GameDealsCopy text={eyebrow} />
          </p>
          <h1 data-scroll-heading className="font-heading text-3xl font-bold text-text md:text-4xl">
            <GameDealsCopy text={title} />
          </h1>
          <p className="text-sm leading-relaxed text-text-muted md:text-base">
            <GameDealsCopy text={subtitle} />
          </p>
        </header>

        {children}

        <div className="space-y-6">
          {sections.map((section) => (
            <section
              key={section.heading}
              data-scroll-card
              data-spotlight
              className="dt-card dt-spotlight-surface space-y-3 p-6"
            >
              <h2 data-scroll-heading className="font-heading text-xl font-bold text-text">
                {section.heading}
              </h2>
              {section.body.map((paragraph, idx) => (
                <p key={idx} className="text-sm leading-relaxed text-text-muted">
                  <GameDealsCopy text={paragraph} />
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside
          data-scroll-card
          data-spotlight
          className="dt-card dt-spotlight-surface flex flex-wrap items-center justify-between gap-4 border-primary/30 bg-primary/5 p-6"
        >
          <div>
            <h3 className="font-heading text-base font-bold text-text">
              Need personal assistance?
            </h3>
            <p className="text-xs text-text-muted">
              Reach us at {STORE_INFO.EMAIL} or {STORE_INFO.PHONE_DISPLAY} ({STORE_INFO.HOURS}).
            </p>
          </div>
          <Link
            to={ROUTE_PATHS.SUPPORT}
            className="inline-flex min-h-[42px] items-center rounded-control bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            Contact Support
          </Link>
        </aside>
      </div>
    </div>
  );
}
