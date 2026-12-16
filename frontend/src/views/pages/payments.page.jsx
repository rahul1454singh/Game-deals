/**
 * @file src/views/pages/payments.page.jsx
 * @description Accepted payment methods, gateway setup status, and NPR transparency (/payments).
 * @layer View
 * @usedBy AppRoutes.
 */

import { useEffect, useState } from 'react';
import { fetchPaymentMethodsConfig } from '../../services/payment.service.js';
import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders payment options and payment gateway setup readiness information.
 * @returns {JSX.Element} Payments page view.
 */
export function PaymentsPage() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    fetchPaymentMethodsConfig()
      .then(setConfig)
      .catch(() => {});
  }, []);

  const methodLines = config?.methods?.length
    ? config.methods.map((m) => `${m.label} (${m.status}): ${m.description}`)
    : [
        'Cash on Delivery (COD): Available across Kathmandu, Lalitpur, and Bhaktapur with a fixed NPR 100 delivery fee.',
        'Outside Valley Advance: Outside-valley orders require a 10% product advance via eSewa, Khalti, Fonepay, or bank transfer.',
      ];

  return (
    <InfoPageShell
      eyebrow="Billing & Payment Setup"
      title="Payment Options"
      subtitle="All GAME DEALS prices are listed clearly in Nepalese Rupees (NPR) with plug-and-play gateway setup."
      sections={[
        {
          heading: 'Available Payment Methods',
          body: methodLines,
        },
        {
          heading: 'Gateway Integration Status',
          body: [
            config?.isLiveGatewayConfigured
              ? 'Live merchant gateway credentials are active.'
              : 'Payment gateway endpoints (/api/payments/methods, /api/payments/initiate, /api/payments/verify) are configured in setup mode — orders store selected payment method & status without live financial charges until merchant keys are added.',
          ],
        },
      ]}
    />
  );
}
