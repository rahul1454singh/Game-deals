/**
 * @file src/views/pages/payments.page.jsx
 * @description Accepted payment methods, COD details, and NPR price transparency (/payments).
 * @layer View
 * @usedBy AppRoutes.
 */

import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders payment options and NPR transparency information.
 * @returns {JSX.Element} Payments page view.
 */
export function PaymentsPage() {
  return (
    <InfoPageShell
      eyebrow="Billing & NPR"
      title="Payment Options"
      subtitle="All GAME DEALS prices are listed clearly in Nepalese Rupees (NPR) with zero surprise card surcharges."
      sections={[
        {
          heading: 'Accepted Payment Methods',
          body: [
            'Cash on Delivery (COD): Available across Kathmandu, Lalitpur, and Bhaktapur with a fixed NPR 100 delivery fee. You may pay cash or scan Fonepay QR upon delivery.',
            'Outside Valley Advance: Outside-valley orders require a 10% product advance via eSewa, Khalti, Fonepay, or bank transfer after our team confirms your courier quote.',
          ],
        },
        {
          heading: 'Price Transparency',
          body: [
            'All displayed prices are in NPR. This storefront is a frontend demonstration prototype and does not transmit real payment credentials or process live financial transactions.',
          ],
        },
      ]}
    />
  );
}
