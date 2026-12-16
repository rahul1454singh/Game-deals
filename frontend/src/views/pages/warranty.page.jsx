/**
 * @file src/views/pages/warranty.page.jsx
 * @description One-year limited hardware warranty coverage, exclusions, and claim guide (/warranty).
 * @layer View
 * @usedBy AppRoutes.
 */

import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders hardware warranty coverage terms.
 * @returns {JSX.Element} Warranty page view.
 */
export function WarrantyPage() {
  return (
    <InfoPageShell
      eyebrow="Hardware Protection"
      title="1-Year Hardware Warranty"
      subtitle="Every peripheral sold by GAME DEALS carries a 1-year limited warranty against manufacturing defects."
      sections={[
        {
          heading: 'Component Coverage Overview',
          body: [
            'Covers factory PCB faults, wireless dongle pairing failures, optical/Hall sensor malfunctions, and speaker/driver failures under normal desk use.',
            'Cables, earpad leatherette wear, and cosmetic keycap shine from normal use are classified as wear consumables.',
          ],
        },
        {
          heading: 'Exclusions from Warranty',
          body: [
            'Physical impact damage, water/beverage spills, power-surge damage from ungrounded outlets, or broken hot-swap sockets caused by misaligned switch pins are excluded.',
          ],
        },
        {
          heading: 'How to File a Warranty Claim',
          body: [
            'Contact our Lalitpur support desk with your order reference and a brief description of the fault. Verified manufacturing defects are repaired or replaced promptly.',
          ],
        },
      ]}
    />
  );
}
