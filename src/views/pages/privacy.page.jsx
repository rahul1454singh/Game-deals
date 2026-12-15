/**
 * @file src/views/pages/privacy.page.jsx
 * @description Storefront privacy policy explaining browser-only localStorage usage (/privacy).
 * @layer View
 * @usedBy AppRoutes.
 */

import { STORE_INFO } from '../../constants/app-config.constant.js';
import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders GAME DEALS's privacy policy page.
 * @returns {JSX.Element} Privacy page view.
 */
export function PrivacyPage() {
  return (
    <InfoPageShell
      eyebrow="Legal"
      title="Privacy Policy"
      subtitle={`How ${STORE_INFO.NAME} handles storefront session, cart, and order preferences in your browser.`}
      sections={[
        {
          heading: '1. Local Browser Storage',
          body: [
            'This frontend-only storefront stores your shopping cart, theme preference (dark/light), mock authentication session, and sample order history strictly inside your browser localStorage.',
            'No personal data, passwords, or payment information is transmitted to any external backend server.',
          ],
        },
        {
          heading: '2. WhatsApp & External Enquiries',
          body: [
            'When you click "Checkout with WhatsApp", an order summary message is prefilled locally in a link to WhatsApp; nothing is sent unless you explicitly confirm sending it inside WhatsApp.',
          ],
        },
        {
          heading: '3. Contact Regarding Your Data',
          body: [
            `You may clear browser site data at any time to reset cart, auth, and order history, or contact ${STORE_INFO.EMAIL} with any privacy questions.`,
          ],
        },
      ]}
    />
  );
}
