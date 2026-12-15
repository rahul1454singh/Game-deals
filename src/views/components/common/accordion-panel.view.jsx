/**
 * @file src/views/components/common/accordion-panel.view.jsx
 * @description Accessible CSS Grid accordion wrapper animating grid-template-rows (0fr to 1fr) and opacity with native inert support.
 * @layer View
 * @usedBy FaqSection, PurchasePanelView, AddressStepView, CheckoutEntryStepView, CategoriesDropdownView, FilterSidebarView, and OrderSummaryView.
 */

import { useEffect, useRef } from 'react';

/**
 * Smoothly expands or collapses panel content using `grid-template-rows` and opacity over `320ms ease-in-out`.
 * Keeps collapsed children `inert` and hidden from screen readers and keyboard focus.
 * @param {object} props - Component props.
 * @param {boolean} props.isOpen - Controls expanded state.
 * @param {string} [props.id] - Optional DOM ID paired with trigger `aria-controls`.
 * @param {import('react').ReactNode} props.children - Collapsible content.
 * @returns {JSX.Element} Grid-animated accordion wrapper.
 */
export function AccordionPanel({ isOpen, id, children }) {
  const outerRef = useRef(null);

  useEffect(() => {
    if (outerRef.current) {
      outerRef.current.inert = !isOpen;
    }
  }, [isOpen]);

  return (
    <div
      ref={outerRef}
      id={id}
      aria-hidden={!isOpen}
      className="grid transition-[grid-template-rows] duration-[var(--dur-medium)]"
      style={{
        gridTemplateRows: isOpen ? '1fr' : '0fr',
        transitionTimingFunction: 'var(--ease-in-out)',
      }}
    >
      <div
        className="overflow-hidden transition-opacity duration-[var(--dur-medium)]"
        style={{
          opacity: isOpen ? 1 : 0,
          visibility: isOpen ? 'visible' : 'hidden',
          transition: isOpen
            ? 'opacity var(--dur-medium) var(--ease-in-out), visibility 0s linear 0s'
            : 'opacity var(--dur-medium) var(--ease-in-out), visibility 0s linear var(--dur-medium)',
        }}
      >
        {children}
      </div>
    </div>
  );
}
