/**
 * @file src/controllers/header-scroll.controller.js
 * @description Hook tracking viewport scroll direction and 50% first-screen threshold to auto-hide/reveal the floating navbar on desktop and mobile.
 * @layer Controller
 * @usedBy SiteHeaderView.
 */

import { useEffect, useRef, useState } from 'react';

const SCROLL_DELTA_THRESHOLD_PX = 4;
const MIN_HALF_SCREEN_PX = 240;
const FIRST_SCREEN_HIDE_RATIO = 0.5;

/**
 * Computes whether the floating navbar should be visible based on scroll position and direction.
 * @param {object} params - Pure evaluation inputs.
 * @param {number} params.currentY - Current vertical scroll offset in pixels.
 * @param {number} params.lastY - Previous vertical scroll offset in pixels.
 * @param {number} params.viewportHeight - Current window innerHeight in pixels.
 * @param {boolean} params.previousVisible - Prior visibility state.
 * @param {boolean} [params.forceVisible=false] - True when an interactive menu/drawer is open.
 * @returns {boolean} Next navbar visibility state.
 */
export function evaluateNavbarVisibility({
  currentY,
  lastY,
  viewportHeight,
  previousVisible,
  forceVisible = false,
}) {
  if (forceVisible) return true;

  const hideThreshold = Math.max(MIN_HALF_SCREEN_PX, viewportHeight * FIRST_SCREEN_HIDE_RATIO);

  if (currentY < hideThreshold) {
    return true;
  }

  if (currentY - lastY > SCROLL_DELTA_THRESHOLD_PX) {
    return false;
  }

  if (lastY - currentY > SCROLL_DELTA_THRESHOLD_PX) {
    return true;
  }

  return previousVisible;
}

/**
 * Manages auto-hiding the top floating navbar when scrolling down past half of the first screen.
 * @param {boolean} [forceVisible=false] - Keeps navbar visible when dropdowns or mobile menu are open.
 * @returns {boolean} True when the navbar should be shown.
 */
export function useHeaderScrollController(forceVisible = false) {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    lastScrollYRef.current = window.scrollY || 0;

    const handleScroll = () => {
      const currentY = window.scrollY || 0;
      const lastY = lastScrollYRef.current;

      setIsVisible((prev) =>
        evaluateNavbarVisibility({
          currentY,
          lastY,
          viewportHeight: window.innerHeight || 800,
          previousVisible: prev,
          forceVisible,
        })
      );

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [forceVisible]);

  return forceVisible ? true : isVisible;
}
