/**
 * @file src/views/components/common/scroll-progress.view.jsx
 * @description Thin 2px brand-gradient page scroll indicator throttled via requestAnimationFrame using GPU scaleX.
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

    const updateProgress = () => {
      rafId = null;
      const barEl = barRef.current;
      if (!barEl) return;

      const docEl = document.documentElement;
      const scrollable = Math.max(0, docEl.scrollHeight - window.innerHeight);
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      barEl.style.setProperty('--scroll-progress', ratio.toFixed(4));
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return <div ref={barRef} aria-hidden="true" className="dt-scroll-progress" />;
}
