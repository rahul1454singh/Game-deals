/**
 * @file src/views/pages/about.page.jsx
 * @description About GAME DEALS brand story and quick links to Catalog, Compare, and Hardware Tester (/about).
 * @layer View
 * @usedBy AppRoutes.
 */

import { Link } from 'react-router-dom';
import { STORE_INFO } from '../../constants/app-config.constant.js';
import { ROUTE_PATHS } from '../../constants/route-paths.constant.js';
import { Button } from '../components/common/button.view.jsx';
import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders the About GAME DEALS editorial page.
 * @returns {JSX.Element} About page view.
 */
export function AboutPage() {
  return (
    <InfoPageShell
      eyebrow="Our Story"
      title={`About ${STORE_INFO.NAME}`}
      subtitle={`${STORE_INFO.TAGLINE} Built in Lalitpur for Nepali gamers, software engineers, and creators who care about every switch, sensor, and pixel.`}
      sections={[
        {
          heading: 'A Setup Is Personal. Choosing It Should Be Clear.',
          body: [
            'Buying gaming peripherals in Nepal should never feel like guesswork. We list exact switch models, optical sensor specs, polling rates, and transparent NPR pricing on every product.',
            'Whether you are upgrading from your first membrane board to a 65% Hall Effect keyboard or dialing in a dual-monitor coding desk, our Jhamsikhel studio is built to help you pick the right fit.',
          ],
        },
        {
          heading: 'Tools Built Into the Storefront',
          body: [
            'Use our same-category Compare Gear matrix to check differences side by side before ordering, or open the browser Hardware Tester to verify key actuation, mouse Hz polling, controller axes, and stereo audio.',
          ],
        },
      ]}
    >
      <div className="flex flex-wrap gap-3">
        <Link to={ROUTE_PATHS.PRODUCTS}>
          <Button>Explore All Gear</Button>
        </Link>
        <Link to={ROUTE_PATHS.COMPARE}>
          <Button variant="secondary">Compare Gear</Button>
        </Link>
        <Link to={ROUTE_PATHS.HARDWARE_TESTER}>
          <Button variant="secondary">Hardware Tester</Button>
        </Link>
      </div>
    </InfoPageShell>
  );
}
