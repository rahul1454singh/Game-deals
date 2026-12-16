/**
 * @file src/views/pages/terms.page.jsx
 * @description Store terms of use, NPR pricing terms, and Nepal delivery provisions (/terms).
 * @layer View
 * @usedBy AppRoutes.
 */

import { STORE_INFO } from '../../constants/app-config.constant.js';
import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders Store Terms page.
 * @returns {JSX.Element} Terms page view.
 */
export function TermsPage() {
  return (
    <InfoPageShell
      eyebrow="Legal"
      title="Store Terms"
      subtitle={`General storefront terms governing catalog listings, NPR pricing, and order verification at ${STORE_INFO.NAME}.`}
      sections={[
        {
          heading: '1. General Provisions',
          body: [
            `${STORE_INFO.NAME} provides this storefront as an e-commerce frontend showcase for gaming gear and PC accessories in Nepal.`,
          ],
        },
        {
          heading: '2. Product Catalog and Availability',
          body: [
            'Stock levels, switch variants, and NPR promotional markdowns ("Overclocked Offers") are subject to availability. Sold-out items cannot be added to cart until restocked.',
          ],
        },
        {
          heading: '3. Pricing and Delivery Rules',
          body: [
            'All prices are displayed in Nepalese Rupees (NPR). Inside Kathmandu Valley deliveries carry a flat NPR 100 fee; outside-valley shipments require a 10% product advance verified prior to dispatch.',
          ],
        },
      ]}
    />
  );
}
