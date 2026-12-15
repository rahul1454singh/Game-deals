/**
 * @file src/controllers/use-sliding-indicator.controller.js
 * @description Measures active nav/tab item bounds to drive a GPU-only translateX + scaleX sliding pill indicator.
 * @layer Controller
 * @usedBy SiteHeaderView, NewArrivalsSection, and ComparePage.
 */

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

const INDICATOR_BASE_WIDTH = 100;

/**
 * Tracks active item DOM measurements inside a relative container and updates indicator `transform` + `opacity`.
 * @param {string|number} activeKey - Currently active key matching an item ref.
 * @returns {{
 *   containerRef: import('react').MutableRefObject<HTMLElement|null>,
 *   indicatorRef: import('react').MutableRefObject<HTMLElement|null>,
 *   registerItem: (key: string|number) => (el: HTMLElement|null) => void
 * }} Container ref, indicator ref, and item ref registrar.
 */
export function useSlidingIndicator(activeKey) {
  const containerRef = useRef(null);
  const indicatorRef = useRef(null);
  const itemsMapRef = useRef(new Map());

  const registerItem = useCallback(
    (key) => (el) => {
      if (el) {
        itemsMapRef.current.set(key, el);
      } else {
        itemsMapRef.current.delete(key);
      }
    },
    []
  );

  const syncPosition = useCallback(() => {
    const indicatorEl = indicatorRef.current;
    const containerEl = containerRef.current;
    const activeEl = itemsMapRef.current.get(activeKey);

    if (!indicatorEl || !containerEl || !activeEl) {
      if (indicatorEl) indicatorEl.style.opacity = '0';
      return;
    }

    const left = activeEl.offsetLeft;
    const width = activeEl.offsetWidth;
    if (width <= 0) {
      indicatorEl.style.opacity = '0';
      return;
    }

    const scaleX = width / INDICATOR_BASE_WIDTH;
    indicatorEl.style.opacity = '1';
    indicatorEl.style.transform = `translate3d(${left}px, 0, 0) scaleX(${scaleX.toFixed(4)})`;
  }, [activeKey]);

  useLayoutEffect(() => {
    syncPosition();
  }, [syncPosition]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    window.addEventListener('resize', syncPosition, { passive: true });
    return () => window.removeEventListener('resize', syncPosition);
  }, [syncPosition]);

  return { containerRef, indicatorRef, registerItem };
}
