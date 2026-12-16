/**
 * @file src/views/components/common/badge.view.jsx
 * @description Pill badge component for product discounts, stock status, and category tags.
 * @layer View
 * @usedBy ProductCardView, PurchasePanelView, OffersSection, and AccountOrdersPage.
 */

const TONE_CLASSES = {
  primary: 'bg-primary/15 text-primary-text border-primary/35',
  accent: 'bg-accent/15 text-accent-text border-accent/35',
  signal: 'bg-signal/15 text-signal-text border-signal/35',
  success: 'bg-success/15 text-success-text border-success/35',
  warning: 'bg-warning/15 text-warning-text border-warning/35',
  danger: 'bg-danger/15 text-danger-text border-danger/35',
  neutral: 'bg-surface-2 text-text-muted border-border',
};

/**
 * Renders a compact pill badge using semantic color tokens.
 * @param {{ tone?: keyof TONE_CLASSES, className?: string, children: import('react').ReactNode }} props - Badge props.
 * @returns {JSX.Element} Styled pill badge.
 */
export function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill border px-2.5 py-0.5 text-xs font-medium ${
        TONE_CLASSES[tone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
