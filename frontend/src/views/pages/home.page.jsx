/**
 * @file src/views/pages/home.page.jsx
 * @description Storefront Home Page rendering all 10 verified sections in exact architectural sequence.
 * @layer View
 * @usedBy AppRoutes (`/`).
 */

import { useProductListController } from '../../controllers/product-list.controller.js';
import { FreeGamesPromoBanner } from '../components/promo/free-games-promo-banner.view.jsx';
import { BentoGridSection } from '../components/sections/bento-grid.section.jsx';
import { BrandMarqueeSection } from '../components/sections/brand-marquee.section.jsx';
import { CommitmentBannerSection } from '../components/sections/commitment-banner.section.jsx';
import { FaqSection } from '../components/sections/faq.section.jsx';
import { FestivalPromoSection } from '../components/sections/festival-promo.section.jsx';
import { HeroSection } from '../components/sections/hero.section.jsx';
import { NewArrivalsSection } from '../components/sections/new-arrivals.section.jsx';
import { OffersSection } from '../components/sections/offers.section.jsx';
import { TopGearSection } from '../components/sections/top-gear.section.jsx';

/**
 * Renders the complete GAME DEALS Home page.
 * @returns {JSX.Element} Home page view.
 */
export function HomePage() {
  const { products } = useProductListController();

  return (
    <div>
      <HeroSection />
      <FreeGamesPromoBanner variant="home" />
      <NewArrivalsSection />
      <div className="dt-container">
        <div className="dt-pcb-divider" aria-hidden="true" />
      </div>
      <OffersSection products={products} />
      <BrandMarqueeSection products={products} />
      <TopGearSection products={products} />
      <div className="dt-container">
        <div className="dt-pcb-divider" aria-hidden="true" />
      </div>
      <FestivalPromoSection />
      <div className="dt-container">
        <div className="dt-pcb-divider" aria-hidden="true" />
      </div>
      <BentoGridSection />
      <div className="dt-container">
        <div className="dt-pcb-divider" aria-hidden="true" />
      </div>
      <CommitmentBannerSection />
      <div className="dt-container">
        <div className="dt-pcb-divider" aria-hidden="true" />
      </div>
      <FaqSection />
    </div>
  );
}
