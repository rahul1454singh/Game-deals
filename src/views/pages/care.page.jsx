/**
 * @file src/views/pages/care.page.jsx
 * @description Hardware care and maintenance guide across keyboards, mice, headphones, monitors, mousepads, and controllers (/care).
 * @layer View
 * @usedBy AppRoutes.
 */

import { InfoPageShell } from '../components/common/info-page-shell.view.jsx';

/**
 * Renders per-category peripheral maintenance instructions.
 * @returns {JSX.Element} Care & maintenance page view.
 */
export function CarePage() {
  return (
    <InfoPageShell
      eyebrow="Maintenance Guide"
      title="Care & Maintenance"
      subtitle="Keep your mechanical switches, PTFE mouse skates, and acoustic ear cushions performing like day one."
      sections={[
        {
          heading: 'Keyboards & Hot-Swap Switches',
          body: [
            'Use a soft brush and compressed air every two weeks to clear dust between keycaps. Always pull keycaps straight upward using a wire puller.',
            'When swapping switches on hot-swap PCBs, check that both metal pins are perfectly straight before pressing them into the socket.',
          ],
        },
        {
          heading: 'Gaming Mice & PTFE Skates',
          body: [
            'Wipe the mouse shell with a lightly dampened microfiber cloth—avoid harsh alcohol solvents on matte grip coatings.',
            'Keep your mousepad free of crumbs and grit so virgin PTFE skates stay smooth and scratch-free.',
          ],
        },
        {
          heading: 'Headphones, Monitors & Controllers',
          body: [
            'Clean IPS/TN monitor panels strictly with distilled water on a dry microfiber cloth (never spray directly onto the panel).',
            'Store wireless headsets and Hall Effect controllers away from direct sunlight and dust when not in use.',
          ],
        },
      ]}
    />
  );
}
