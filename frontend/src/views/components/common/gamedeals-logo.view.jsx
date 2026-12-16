/**
 * @file src/views/components/common/gamedeals-logo.view.jsx
 * @description Reusable GAME DEALS brand logo and shining wordmark components supporting dark/light visibility and Navbar/Footer "NEPAL GEAR STORE" sub-badge.
 * @layer View
 * @usedBy SiteHeader, SiteFooter, MobileMenuDrawer, LoginSplitPanel, CheckoutPage, CheckoutConfirmation, NotFoundPage, InfoPageShell, and SkeletonView.
 */

const LOGO_SIZES = {
  sm: {
    width: 40,
    height: 23,
    titleClass: 'text-[15px] sm:text-[17px]',
    subClass: 'text-[9px]',
  },
  md: {
    width: 48,
    height: 27,
    titleClass: 'text-lg sm:text-xl',
    subClass: 'text-[10px]',
  },
  lg: {
    width: 58,
    height: 33,
    titleClass: 'text-xl sm:text-2xl',
    subClass: 'text-[10.5px]',
  },
};

/**
 * Renders inline "GAME DEALS" text with the continuous theme-colored animated gradient flow.
 * Uses gradient color flow only (no position/scale motion) across every storefront reference.
 * @param {{ className?: string }} [props] - Optional typography utility overrides.
 * @returns {JSX.Element} Animated gradient inline GAME DEALS wordmark span.
 */
export function GameDealsText({ className = '' }) {
  return (
    <span
      className={`animated-gradient-text inline-block font-heading font-bold uppercase tracking-[0.03em] ${className}`}
    >
      GAME DEALS
    </span>
  );
}

/**
 * Renders copy text while highlighting every "GAME DEALS" mention with the infinite shining wordmark.
 * @param {{ text: string }} props - Component props containing source text.
 * @returns {import('react').ReactNode} Copy with highlighted GAME DEALS spans.
 */
export function GameDealsCopy({ text }) {
  if (typeof text !== 'string' || !text.includes('GAME DEALS')) {
    return text;
  }

  return text
    .split(/(GAME DEALS)/g)
    .map((part, idx) => (part === 'GAME DEALS' ? <GameDealsText key={idx} /> : part));
}

/**
 * Renders the GAME DEALS controller emblem using `/brand/gamedeals-logo.png`.
 * Applies `invert dark:invert-0` so the white controller automatically switches to black in light/white mode
 * and stays white in dark mode, guaranteeing crisp visibility in both themes without extra background boxes.
 * Renders the "NEPAL" + green-outlined "GEAR STORE" sub-badge strictly where `showBadge` is enabled (Navbar & Footer).
 * @param {object} [props] - Logo configuration props.
 * @param {'full'|'icon'} [props.variant='full'] - Renders icon+wordmark (`full`) or emblem only (`icon`).
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Sizing preset preserving the 680:383 (~1.775) controller aspect ratio.
 * @param {boolean} [props.showBadge=false] - Shows "NEPAL GEAR STORE" sub-row below "GAME DEALS" (used only in Navbar & Footer).
 * @param {string} [props.className] - Extra container classes.
 * @param {string} [props.titleClassName='animated-gradient-text'] - Wordmark styling class override.
 * @param {boolean} [props.rgbGlow=false] - Wraps the original controller emblem with an outer flowing rainbow RGB glow.
 * @returns {JSX.Element} Reusable GAME DEALS brand logo mark.
 */
export function GameDealsLogo({
  variant = 'full',
  size = 'md',
  showBadge = false,
  className = '',
  titleClassName = 'animated-gradient-text',
  rgbGlow = false,
}) {
  const dims = LOGO_SIZES[size] || LOGO_SIZES.md;

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {rgbGlow ? (
        <span
          className="relative inline-flex shrink-0 items-center justify-center"
          style={{ width: dims.width, height: dims.height }}
        >
          <span aria-hidden="true" className="dt-controller-rgb-aura">
            <span className="dt-controller-rgb-mask">
              <span className="dt-rgb-line-track" />
            </span>
          </span>
          <span aria-hidden="true" className="dt-controller-rgb-rim">
            <span className="dt-controller-rgb-mask">
              <span className="dt-rgb-line-track" />
            </span>
          </span>
          <picture className="relative z-10 block h-full w-full">
            <source srcSet="/brand/gamedeals-logo-sm.webp" type="image/webp" />
            <img
              src="/brand/gamedeals-logo.png"
              alt="GAME DEALS logo"
              width={dims.width}
              height={dims.height}
              decoding="async"
              className="block h-full w-full object-contain invert dark:invert-0"
            />
          </picture>
        </span>
      ) : (
        <picture className="block shrink-0">
          <source srcSet="/brand/gamedeals-logo-sm.webp" type="image/webp" />
          <img
            src="/brand/gamedeals-logo.png"
            alt="GAME DEALS logo"
            width={dims.width}
            height={dims.height}
            decoding="async"
            className="block shrink-0 object-contain invert dark:invert-0"
          />
        </picture>
      )}

      {variant === 'full' && (
        <span className="flex flex-col leading-none">
          <span
            className={`${titleClassName} inline-block font-heading font-extrabold uppercase tracking-[0.04em] ${dims.titleClass}`}
          >
            GAME DEALS
          </span>
          {showBadge && (
            <span className="mt-1 inline-flex items-center gap-1.5 leading-none">
              <span
                className={`font-heading font-bold uppercase tracking-[0.2em] text-text-muted ${dims.subClass}`}
              >
                NEPAL
              </span>
              <span
                className={`inline-flex items-center rounded-[5px] border border-emerald-500/60 bg-emerald-500/10 px-1.5 py-[2px] font-heading font-bold uppercase tracking-[0.12em] text-emerald-700 dark:border-[#19996B]/70 dark:bg-[#07261B] dark:text-[#34D399] ${dims.subClass}`}
              >
                GEAR STORE
              </span>
            </span>
          )}
        </span>
      )}
    </span>
  );
}
