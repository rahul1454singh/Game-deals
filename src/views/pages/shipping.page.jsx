/**
 * @file src/views/pages/shipping.page.jsx
 * @description Nepal shipping rates, delivery timelines, and Inside vs Outside Kathmandu Valley rules (/shipping).
 * @layer View
 * @usedBy AppRoutes.
 */

import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders Nepal delivery policies and zone rates.
 * @returns {JSX.Element} Shipping page view.
 */
export function ShippingPage() {
  return (
    <InfoPageShell
      eyebrow="Delivery Policy"
      title="Shipping & Delivery"
      subtitle="Transparent delivery rates across Kathmandu Valley and tracked regional courier partners across all 77 districts of Nepal."
      sections={[
        {
          heading: 'Delivery Rates and Timelines',
          body: [
            'Inside Kathmandu Valley (Kathmandu, Lalitpur, and Bhaktapur): Fixed NPR 100 delivery fee. Orders confirmed before 2:00 PM arrive same-day or within 24 hours.',
            'Outside Kathmandu Valley: Delivered in 3 to 6 business days depending on your district courier hub (Pokhara, Chitwan, Biratnagar, Butwal, Dharan, etc.). Courier fees are confirmed with you prior to dispatch.',
          ],
        },
        {
          heading: 'Verification and Dispatch',
          body: [
            'Outside-valley shipments require a 10% product advance before dispatch. The remaining 90% balance plus agreed courier fee is payable on delivery.',
            'Every parcel is packed in double-walled protective cushioning to safeguard keyboards, monitors, and audio drivers in transit.',
          ],
        },
        {
          heading: 'Transit Advisories and Public Holidays',
          body: [
            'Dispatches pause on Saturdays and major Nepali national holidays (Dashain, Tihar, Holi). Highway weather advisories may add 1–2 days to remote hill districts.',
          ],
        },
      ]}
    />
  );
}
