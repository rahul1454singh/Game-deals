/**
 * @file src/views/components/common/scroll-progress.view.jsx
 * @description Thin 2px brand-gradient page scroll indicator throttled via requestAnimationFrame using GPU scaleX and cached scroll height.
 * @layer View
 * @usedBy MainLayout.
 */

import { useEffect, useRef } from 'react';

/**
 * Renders a fixed 2px brand-gradient scroll progress bar at the top edge of the viewport.
 * @returns {JSX.Element} GPU-animated scroll progress bar.
 */
export function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;
    let rafId = null;
    let cachedScrollable = 0;

    const measureScrollable = () => {
      const docEl = document.documentElement;
      cachedScrollable = Math.max(0, docEl.scrollHeight - window.innerHeight);
    };

    const updateProgress = () => {
      rafId = null;
      const barEl = barRef.current;
      if (!barEl) return;

      const ratio =
        cachedScrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / cachedScrollable)) : 0;
      barEl.style.setProperty('--scroll-progress', ratio.toFixed(4));
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateProgress);
    };

    const handleResize = () => {
      measureScrollable();
      handleScroll();
    };

    measureScrollable();
    updateProgress();

    let resizeObserver = null;
    if (typeof ResizeObserver === 'function' && document.body) {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(document.body);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <div ref={barRef} aria-hidden="true" className="dt-scroll-progress" />;
}
