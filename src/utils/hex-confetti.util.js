/**
 * @file src/utils/hex-confetti.util.js
 * @description Restrained 14-piece hexagonal SVG confetti burst for order confirmation using GPU-only Web Animations API.
 * @layer Util
 * @usedBy CheckoutConfirmationView.
 */

const CONFETTI_COLORS = ['#7C5CFF', '#FF7A45', '#22D3EE'];
const CONFETTI_COUNT = 14;
const CONFETTI_DURATION_MS = 1200;

/**
 * Emits 14 small SVG hexagon particles that burst outward and fall once over 1.2s, then removes all nodes.
 * Respects `prefers-reduced-motion: reduce`.
 * @param {HTMLElement|null} originEl - Anchor element (confirmation checkmark badge).
 * @returns {() => void} Cleanup callback cancelling animations and removing leftover nodes.
 */
export function launchHexConfetti(originEl) {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !originEl) {
    return () => {};
  }

  const prefersReduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  if (prefersReduced || typeof originEl.getBoundingClientRect !== 'function') {
    return () => {};
  }

  const rect = originEl.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return () => {};

  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const pieces = [];

  for (let i = 0; i < CONFETTI_COUNT; i += 1) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    const size = 8 + (i % 3) * 2;
    svg.style.position = 'fixed';
    svg.style.left = '0px';
    svg.style.top = '0px';
    svg.style.width = `${size}px`;
    svg.style.height = `${size}px`;
    svg.style.pointerEvents = 'none';
    svg.style.zIndex = '9999';
    svg.style.willChange = 'transform, opacity';

    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    poly.setAttribute('points', '8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5');
    poly.setAttribute('fill', CONFETTI_COLORS[i % CONFETTI_COLORS.length]);
    svg.appendChild(poly);

    document.body.appendChild(svg);
    pieces.push(svg);

    const angle = ((Math.PI * 2) / CONFETTI_COUNT) * i + (i % 2 ? 0.15 : -0.12);
    const spread = 56 + (i % 4) * 22;
    const peakX = originX + Math.cos(angle) * spread;
    const peakY = originY + Math.sin(angle) * (spread * 0.72) - 24;
    const endX = peakX + Math.cos(angle) * 18;
    const endY = peakY + 72 + (i % 3) * 18;
    const rot = (i % 2 === 0 ? 1 : -1) * (140 + i * 24);

    if (typeof svg.animate === 'function') {
      const anim = svg.animate(
        [
          {
            transform: `translate3d(${originX}px, ${originY}px, 0) scale(0.4) rotate(0deg)`,
            opacity: 0,
            offset: 0,
          },
          {
            transform: `translate3d(${peakX}px, ${peakY}px, 0) scale(1) rotate(${rot * 0.5}deg)`,
            opacity: 1,
            offset: 0.35,
          },
          {
            transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.75) rotate(${rot}deg)`,
            opacity: 0,
            offset: 1,
          },
        ],
        {
          duration: CONFETTI_DURATION_MS,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        }
      );

      anim.finished.then(() => svg.remove()).catch(() => svg.remove());
    } else {
      svg.remove();
    }
  }

  return () => {
    pieces.forEach((node) => node.remove());
  };
}
