/**
 * @file src/controllers/use-count-up.controller.js
 * @description RequestAnimationFrame number count-up hook with reduced-motion instant fallback.
 * @layer Controller
 * @usedBy ReviewListView and unit tests.
 */

import { useEffect, useState } from 'react';

/**
 * Smoothly interpolates a numeric readout from 0 to `target` when `active` becomes true.
 * @param {object} params - Hook parameters.
 * @param {number} params.target - Final numeric target.
 * @param {boolean} [params.active=true] - Starts animation when true.
 * @param {number} [params.duration=700] - Animation duration in milliseconds.
 * @param {number} [params.decimals=0] - Decimal precision to preserve.
 * @returns {number} Current animated numeric value.
 */
export function useCountUp({ target, active = true, duration = 700, decimals = 0 }) {
  const safeTarget = Number.isFinite(Number(target)) ? Number(target) : 0;
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) {
      setValue(0);
      return undefined;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

    if (prefersReduced || duration <= 0 || typeof requestAnimationFrame !== 'function') {
      setValue(safeTarget);
      return undefined;
    }

    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Ease-out cubic curve for natural deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Number((safeTarget * eased).toFixed(decimals));
      setValue(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(safeTarget);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [safeTarget, active, duration, decimals]);

  return value;
}
