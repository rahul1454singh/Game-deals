/**
 * @file src/controllers/use-tilt.controller.js
 * @description Fine-pointer 3D tilt, glare coordinate, and opposite shadow-glow hook using requestAnimationFrame and CSS variables.
 * @layer Controller
 * @usedBy ProductCardView.
 */

import { useCallback, useEffect, useRef } from 'react';

/**
 * Checks whether the device supports fine pointer hover and does not prefer reduced motion.
 * @returns {boolean} True when interactive 3D tilt should run.
 */
function canRunTilt() {
  if (typeof window === 'undefined') return false;
  const finePointer = Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches);
  const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  return finePointer && !reduced;
}

/**
 * Provides ref and pointer handlers applying 3D tilt (`--rx`, `--ry`, `--mx`, `--my`, `--gx`, `--gy`) without React re-renders.
 * @param {{ maxTilt?: number, glowShift?: number }} [options] - Tilt intensity options.
 * @returns {{
 *   ref: import('react').MutableRefObject<HTMLElement|null>,
 *   tiltHandlers: {
 *     onMouseEnter: () => void,
 *     onMouseMove: (event: import('react').MouseEvent<HTMLElement>) => void,
 *     onMouseLeave: () => void
 *   }
 * }} Ref and event handlers.
 */
export function useTilt({ maxTilt = 6, glowShift = 10 } = {}) {
  const ref = useRef(null);
  const rafRef = useRef(null);
  const latestCoordsRef = useRef(null);

  const resetVars = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.removeAttribute('data-tilting');
    el.style.removeProperty('will-change');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    el.style.setProperty('--gx', '0');
    el.style.setProperty('--gy', '0');
  }, []);

  const onMouseEnter = useCallback(() => {
    if (!canRunTilt() || !ref.current) return;
    ref.current.setAttribute('data-tilting', 'true');
    ref.current.style.willChange = 'transform';
  }, []);

  const onMouseMove = useCallback(
    (event) => {
      if (!canRunTilt() || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      latestCoordsRef.current = { px, py };

      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const el = ref.current;
        const coords = latestCoordsRef.current;
        if (!el || !coords) return;

        // Tilt toward the pointer; shadow glow shifts opposite to tilt like physical light
        const nx = (coords.px - 0.5) * 2;
        const ny = (coords.py - 0.5) * 2;
        const rx = (-ny * maxTilt).toFixed(2);
        const ry = (nx * maxTilt).toFixed(2);
        const gx = (-nx * glowShift).toFixed(2);
        const gy = (-ny * glowShift).toFixed(2);

        el.style.setProperty('--rx', `${rx}deg`);
        el.style.setProperty('--ry', `${ry}deg`);
        el.style.setProperty('--mx', `${(coords.px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(coords.py * 100).toFixed(1)}%`);
        el.style.setProperty('--gx', gx);
        el.style.setProperty('--gy', gy);
      });
    },
    [maxTilt, glowShift]
  );

  const onMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    resetVars();
  }, [resetVars]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return {
    ref,
    tiltHandlers: {
      onMouseEnter,
      onMouseMove,
      onMouseLeave,
    },
  };
}
