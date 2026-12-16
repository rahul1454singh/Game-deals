/**
 * @file src/views/pages/returns.page.jsx
 * @description Returns and 24-hour Dead-on-Arrival / transit damage exchange policy page (/returns).
 * @layer View
 * @usedBy AppRoutes.
 */

import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders GAME DEALS's returns and exchange policy.
 * @returns {JSX.Element} Returns page view.
 */
export function ReturnsPage() {
  return (
    <InfoPageShell
      eyebrow="Exchange Policy"
      title="Returns & Exchanges"
      subtitle="Clear 24-hour replacement protection if an item arrives damaged in transit or Dead on Arrival (DOA)."
      sections={[
        {
          heading: 'Exchange Eligibility',
          body: [
            'Report any Dead-on-Arrival (DOA) hardware fault, missing box contents, or physical transit damage within 24 hours of delivery.',
            'Keep the original retail box, serial stickers, cables, dongles, and protective inserts intact.',
          ],
        },
        {
          heading: 'Eligible vs. Excluded Cases',
          body: [
            'Eligible for replacement: Wrong model/variant shipped, DOA sensor/PCB failure, dead pixels exceeding manufacturer spec on delivery, or broken seals.',
            'Excluded from replacement: Change-of-mind after unsealing, liquid spills, bent pins from forced switch swaps, or unauthorized firmware/hardware mods.',
          ],
        },
        {
          heading: 'Exchange Claim Procedure',
          body: [
            'Record a quick unboxing/issue clip and message our support team with your order number (GD-2026-XXXX). Inside-valley replacements are swapped at your doorstep or Jhamsikhel studio.',
          ],
        },
      ]}
    />
  );
}
