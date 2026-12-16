/**
 * @file src/views/components/common/rgb-light-line.view.jsx
 * @description Continuous seamless rainbow RGB light strip with blurred glow under-layer, shown below the Test Gear heading on mobile viewports.
 * @layer View
 * @usedBy HardwareTesterPage and MobileMenuDrawerView.
 */

/**
 * Renders a rounded 3.5px RGB gradient light bar with seamless GPU-composited motion.
 * Falls back to a static gradient bar under `prefers-reduced-motion: reduce`.
 * @param {{ className?: string, mobileOnly?: boolean }} [props] - Visibility and wrapper classes.
 * @returns {JSX.Element} Decorative RGB light line.
 */
export function RgbLightLine({ className = '', mobileOnly = true }) {
  return (
    <div
      data-rgb-light-line="true"
      aria-hidden="true"
      className={`relative w-full ${mobileOnly ? 'md:hidden' : ''} ${className}`}
    >
      <div className="dt-rgb-line-wrap dt-rgb-line-glow-wrap">
        <span className="dt-rgb-line-track" />
      </div>
      <div className="dt-rgb-line-wrap">
        <span className="dt-rgb-line-track" />
      </div>
    </div>
  );
}
