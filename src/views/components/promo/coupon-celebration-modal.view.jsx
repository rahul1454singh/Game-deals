/**
 * @file src/views/components/promo/coupon-celebration-modal.view.jsx
 * @description Fast, lag-free Congratulations popup shown during the canvas confetti burst with coupon details, simple guide, and Spin CTA.
 * @layer View
 * @usedBy MainLayout.
 */

import { Compass, Gamepad2, PartyPopper, Sparkles, Ticket, X } from 'lucide-react';
import { useRef } from 'react';
import { useSpinGameController } from '../../../controllers/spin-game.controller.js';
import { useDialogA11y } from '../../../controllers/use-dialog-a11y.controller.js';
import { Badge } from '../common/badge.view.jsx';
import { Button } from '../common/button.view.jsx';

/**
 * Renders the centered Congratulations popup after grabbing a spin coupon or unlocking paid spins at checkout.
 * @returns {JSX.Element} Always-mounted Coupon Celebration dialog.
 */
export function CouponCelebrationModal() {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);

  const celebration = useSpinGameController((s) => s.celebrationPopup);
  const closeCelebration = useSpinGameController((s) => s.closeCelebrationPopup);
  const openSpinBoardFromCelebration = useSpinGameController((s) => s.openSpinBoardFromCelebration);

  const isOpen = Boolean(celebration);

  useDialogA11y({
    isOpen,
    overlayRef,
    panelRef,
    onClose: closeCelebration,
  });

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{
        visibility: isOpen ? 'visible' : 'hidden',
        transition: isOpen
          ? 'opacity 180ms var(--ease-out), visibility 0s linear 0s'
          : 'opacity 140ms var(--ease-in), visibility 0s linear 140ms',
      }}
      role="dialog"
      aria-modal={isOpen ? 'true' : undefined}
      aria-hidden={!isOpen}
      aria-label="Coupon Congratulations"
      onClick={closeCelebration}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`dt-card relative w-full max-w-lg overflow-hidden border-signal/50 bg-surface p-6 shadow-2xl ${
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        style={{
          transition: isOpen
            ? 'transform 180ms var(--ease-out), opacity 180ms var(--ease-out)'
            : 'transform 140ms var(--ease-in), opacity 140ms var(--ease-in)',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {celebration && (
          <>
            <div
              aria-hidden="true"
              className="dt-deal-gradient pointer-events-none absolute inset-x-0 top-0 h-1.5"
            />

            <button
              type="button"
              onClick={closeCelebration}
              aria-label="Close congratulations dialog"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-control text-text-muted hover:bg-surface-2 hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="space-y-5">
              {/* Header Icon & Congrats Message */}
              <div className="flex flex-col items-center space-y-2.5 pt-2 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/15 text-accent-text">
                  <PartyPopper className="h-7 w-7" aria-hidden="true" />
                </span>
                <Badge tone="success">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Coupon Ready
                </Badge>
                <h2 className="font-heading text-2xl font-bold text-text">{celebration.title}</h2>
                <p className="text-sm text-text-muted">{celebration.subtitle}</p>
              </div>

              {/* Coupon Details Ticket */}
              <div className="rounded-card border border-dashed border-signal/60 bg-signal/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-signal-text" aria-hidden="true" />
                    <span className="font-mono text-base font-extrabold tracking-wider text-text">
                      {celebration.couponCode}
                    </span>
                  </div>
                  <Badge tone="primary">
                    {celebration.spinsGranted} Spin{celebration.spinsGranted > 1 ? 's' : ''} Ready
                  </Badge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-text-muted">
                  {celebration.ruleNote}
                </p>
              </div>

              {/* Simple Guide: How to Get More Spins */}
              {Array.isArray(celebration.howToObtain) && celebration.howToObtain.length > 0 && (
                <div className="space-y-2 rounded-card border border-border bg-surface-2/60 p-4 text-xs">
                  <p className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wider text-signal-text">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Quick Guide · How to Get More Spins
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-text-muted">
                    {celebration.howToObtain.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Primary Spin Action */}
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button variant="secondary" size="md" onClick={closeCelebration}>
                  Close
                </Button>
                <Button variant="primary" size="md" onClick={openSpinBoardFromCelebration}>
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  Spin
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
