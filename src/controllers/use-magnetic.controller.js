/**
 * @file src/controllers/use-magnetic.controller.js
 * @description Fine-pointer magnetic button pull hook (up to 8px) using requestAnimationFrame and spring settle.
 * @layer Controller
 * @usedBy HeroSection, CartDrawerView, AddressStepView, and PurchasePanelView.
 */

import { useCallback, useEffect, useRef } from 'react';

const SPRING_RETURN_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

/**
 * Checks if fine-pointer hover is available and reduced motion is off.
 * @returns {boolean} True when magnetic pull is allowed.
 */
function canUseMagnetic() {
  if (typeof window === 'undefined') return false;
  const finePointer = Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches);
  const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  return finePointer && !reduced;
}

/**
 * Attaches magnetic pointer tracking (pulling up to `maxOffset` px) to primary CTA elements.
 * @param {{ maxOffset?: number }} [options] - Configuration options.
 * @returns {{
 *   ref: import('react').MutableRefObject<HTMLElement|null>,
 *   magneticHandlers: {
 *     onMouseEnter: () => void,
 *     onMouseMove: (event: import('react').MouseEvent<HTMLElement>) => void,
 *     onMouseLeave: () => void
 *   }
 * }} Ref and event handlers.
 */
export function useMagnetic({ maxOffset = 8 } = {}) {
  const ref = useRef(null);
  const rafRef = useRef(null);
  const deltaRef = useRef({ dx: 0, dy: 0 });

  const onMouseEnter = useCallback(() => {
    if (!canUseMagnetic() || !ref.current) return;
    ref.current.style.willChange = 'transform';
    ref.current.style.transition = 'transform 100ms linear';
  }, []);

  const onMouseMove = useCallback(
    (event) => {
      if (!canUseMagnetic() || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const relX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const relY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      deltaRef.current = {
        dx: Math.max(-maxOffset, Math.min(maxOffset, relX * maxOffset)),
        dy: Math.max(-maxOffset, Math.min(maxOffset, relY * maxOffset)),
      };

      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (!ref.current) return;
        const { dx, dy } = deltaRef.current;
        ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
    },
    [maxOffset]
  );

  const onMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = ref.current;
    if (!el) return;
    el.style.transition = `transform 420ms ${SPRING_RETURN_EASING}`;
    el.style.transform = 'translate3d(0, 0, 0)';
    setTimeout(() => {
      if (ref.current === el) {
        el.style.removeProperty('will-change');
      }
    }, 430);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return {
    ref,
    magneticHandlers: {
      onMouseEnter,
      onMouseMove,
      onMouseLeave,
    },
  };
}
