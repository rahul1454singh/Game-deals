/**
 * @file src/views/components/common/reveal.view.jsx
 * @description Scroll-reveal wrapper applying GPU-composited .dt-reveal and --stagger-index transitions.
 * @layer View
 * @usedBy Home sections, ProductListingPage, CategoriesPage, BrandsPage, and SiteFooterView.
 */

import { useInView } from '../../../controllers/use-in-view.controller.js';

/**
 * Wraps content with a once-only scroll reveal transition staggered by `--stagger-index`.
 * When `inView` is omitted, attaches its own `useInView(0.04)` observer so tall mobile cards reveal reliably as they enter.
 * @param {object} props - Component props.
 * @param {number} [props.index=0] - Stagger step index (50ms per step, capped at 4).
 * @param {boolean} [props.inView] - Optional parent-controlled visibility flag.
 * @param {string} [props.className] - Additional wrapper classes.
 * @param {import('react').ReactNode} props.children - Revealed content.
 * @returns {JSX.Element} Scroll-reveal wrapper element.
 */
export function Reveal({ index = 0, inView: controlledInView, className = '', children }) {
  const { ref, inView: selfInView } = useInView(0.04);
  const isControlled = typeof controlledInView === 'boolean';
  const visible = isControlled ? controlledInView : selfInView;

  return (
    <div
      ref={isControlled ? undefined : ref}
      className={`dt-reveal ${visible ? 'in-view' : ''} ${className}`}
      style={{ '--stagger-index': index }}
    >
      {children}
    </div>
  );
}
