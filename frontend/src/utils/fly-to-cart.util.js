/**
 * @file src/utils/fly-to-cart.util.js
 * @description Web Animations API curved product fly-to-cart animation targeting the visible desktop or mobile cart badge.
 * @layer Util
 * @usedBy ProductCardView and PurchasePanelView.
 */

const FLY_DURATION_MS = 700;

const THEME_GRADIENT_DOTS = {
  violet: 'linear-gradient(135deg, #7C5CFF, #22D3EE)',
  cyan: 'linear-gradient(135deg, #22D3EE, #7C5CFF)',
  emerald: 'linear-gradient(135deg, #22C55E, #22D3EE)',
  amber: 'linear-gradient(135deg, #FF7A45, #7C5CFF)',
};

/**
 * Resolves the visible cart target button (mobile tab bar on small screens, desktop header otherwise).
 * @returns {HTMLElement|null} Visible cart trigger element.
 */
function findVisibleCartTarget() {
  if (typeof document === 'undefined') return null;
  const targets = Array.from(document.querySelectorAll('[data-cart-target]'));
  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

/**
 * Resolves gradient background matching the product visual theme family.
 * @param {string} [visualTheme='violet-keyboard'] - Visual theme key.
 * @returns {string} CSS gradient background.
 */
function resolveCloneGradient(visualTheme = '') {
  const family = String(visualTheme).split('-')[0];
  return THEME_GRADIENT_DOTS[family] || THEME_GRADIENT_DOTS.violet;
}

/**
 * Animates a lightweight GPU-composited product puck in a curved arc from `sourceEl` to the cart icon.
 * Skips cleanly when `prefers-reduced-motion: reduce` is enabled or Web Animations API is unavailable.
 * @param {object} params - Animation parameters.
 * @param {HTMLElement|null} params.sourceEl - Button or product card element originating the add-to-cart action.
 * @param {string} [params.visualTheme] - Product visual theme token for clone coloring.
 * @returns {Promise<void>} Resolves when the 700ms flight finishes (or immediately if skipped).
 */
export async function flyToCart({ sourceEl, visualTheme = 'violet-keyboard' } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const prefersReduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  if (prefersReduced || !sourceEl || typeof sourceEl.getBoundingClientRect !== 'function') {
    return;
  }

  const targetEl = findVisibleCartTarget();
  if (!targetEl) return;

  const startRect = sourceEl.getBoundingClientRect();
  const endRect = targetEl.getBoundingClientRect();
  if (startRect.width === 0 && endRect.width === 0) return;

  const cloneSize = 40;
  const startX = startRect.left + startRect.width / 2 - cloneSize / 2;
  const startY = startRect.top + startRect.height / 2 - cloneSize / 2;
  const endX = endRect.left + endRect.width / 2 - cloneSize / 2;
  const endY = endRect.top + endRect.height / 2 - cloneSize / 2;

  // Curved midpoint lifted above the straight line between source and cart
  const midX = (startX + endX) / 2;
  const arcLift = Math.min(110, Math.max(48, Math.abs(endX - startX) * 0.22));
  const midY = Math.min(startY, endY) - arcLift;

  const puck = document.createElement('div');
  puck.setAttribute('aria-hidden', 'true');
  puck.style.position = 'fixed';
  puck.style.left = '0px';
  puck.style.top = '0px';
  puck.style.width = `${cloneSize}px`;
  puck.style.height = `${cloneSize}px`;
  puck.style.borderRadius = '12px';
  puck.style.pointerEvents = 'none';
  puck.style.zIndex = '9999';
  puck.style.background = resolveCloneGradient(visualTheme);
  puck.style.border = '1px solid rgba(255, 255, 255, 0.35)';
  puck.style.boxShadow = '0 10px 24px -6px rgba(124, 92, 255, 0.5)';
  puck.style.willChange = 'transform, opacity';
  puck.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(1)`;

  if (typeof puck.animate !== 'function') {
    return;
  }

  document.body.appendChild(puck);

  try {
    const animation = puck.animate(
      [
        {
          transform: `translate3d(${startX}px, ${startY}px, 0) scale(1)`,
          opacity: 0.96,
          offset: 0,
        },
        {
          transform: `translate3d(${midX}px, ${midY}px, 0) scale(0.75)`,
          opacity: 0.95,
          offset: 0.45,
        },
        {
          transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.32)`,
          opacity: 0.72,
          offset: 0.85,
        },
        {
          transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.2)`,
          opacity: 0,
          offset: 1,
        },
      ],
      {
        duration: FLY_DURATION_MS,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    await animation.finished.catch(() => undefined);
  } finally {
    puck.remove();
  }
}
