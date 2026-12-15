/**
 * @file src/views/components/sections/promo-sections.test.jsx
 * @description Tests redesigned Bang for the buck deals promo card and Top Gear Hall of Fame banner.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ROUTE_PATHS, buildBrandRoute } from '../../../constants/route-paths.constant.js';
import { BrandMarqueeSection } from './brand-marquee.section.jsx';
import { TopGearSection } from './top-gear.section.jsx';

describe('Homepage promo sections redesign', () => {
  it('renders Bang for the buck deals card with real hardware images and without a % discount badge', () => {
    const { container } = render(
      <MemoryRouter>
        <BrandMarqueeSection />
      </MemoryRouter>
    );

    expect(screen.getByText(/Bang for the buck/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Shop Deals/i })).toHaveAttribute(
      'href',
      buildBrandRoute('ajazz')
    );
    expect(screen.queryByText(/^\s*%\s*$/)).not.toBeInTheDocument();
    expect(container.querySelector('.dt-promo-mouse-float')).toBeInTheDocument();
    expect(container.querySelector('.dt-promo-kb-float')).toBeInTheDocument();
  });

  it('renders Top Gear Hall of Fame banner with animated monitor scene safely in jsdom', () => {
    const { container } = render(
      <MemoryRouter>
        <TopGearSection />
      </MemoryRouter>
    );

    expect(screen.getByText(/Hall of Fame/i)).toBeInTheDocument();
    expect(screen.getByText(/Level Up Your/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Shop Top Gear/i })).toHaveAttribute(
      'href',
      ROUTE_PATHS.PRODUCTS
    );
    expect(container.querySelector('.dt-topgear-movie-pan')).toBeInTheDocument();
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });
});
