/**
 * @file src/controllers/use-in-view.controller.js
 * @description IntersectionObserver hook (threshold 0.15, fire once) for scroll-triggered section and grid reveals.
 * @layer Controller
 * @usedBy RevealView, OffersSection, TopGearSection, FestivalPromoSection, BentoGridSection, CommitmentBannerSection, FaqSection, and ReviewListView.
 */

import { useEffect, useRef, useState } from 'react';

const DEFAULT_THRESHOLD = 0.15;

/**
 * Tracks when a DOM element enters the viewport using IntersectionObserver.
 * Immediately reveals when `prefers-reduced-motion: reduce` is enabled or IntersectionObserver is unsupported.
 * @param {number|{ threshold?: number, rootMargin?: string, triggerOnce?: boolean }} [optionsOrThreshold=0.15] - Threshold or observer config.
 * @returns {{ ref: import('react').MutableRefObject<HTMLElement|null>, inView: boolean, isInView: boolean }} Element ref and visibility flags.
 */
export function useInView(optionsOrThreshold = DEFAULT_THRESHOLD) {
  const {
    threshold = DEFAULT_THRESHOLD,
    rootMargin = '0px',
    triggerOnce = true,
  } = typeof optionsOrThreshold === 'number'
    ? { threshold: optionsOrThreshold }
    : optionsOrThreshold || {};

  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    if (
      typeof window === 'undefined' ||
      typeof window.IntersectionObserver !== 'function' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    ) {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          setInView(true);
          if (triggerOnce) {
            observer.disconnect();
          }
        } else if (!triggerOnce) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, inView, isInView: inView };
}
