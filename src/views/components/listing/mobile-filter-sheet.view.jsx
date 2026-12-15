/**
 * @file src/views/components/listing/mobile-filter-sheet.view.jsx
 * @description Always-mounted mobile slide-up filter bottom sheet with drag-down-to-dismiss pointer gesture and focus trap.
 * @layer View
 * @usedBy ProductListingPage.
 */

import { X } from 'lucide-react';
import { useRef } from 'react';
import { useDialogA11y } from '../../../controllers/use-dialog-a11y.controller.js';
import { Button } from '../common/button.view.jsx';
import { FilterSidebar } from './filter-sidebar.view.jsx';

const DISMISS_DISTANCE_RATIO = 0.3;
const FLICK_VELOCITY_PX_PER_MS = 0.55;

/**
 * Renders the mobile slide-up drawer housing product catalog filters with pointer drag-down dismissal.
 * @param {object} props - Sheet props.
 * @param {boolean} props.isOpen - Controls visibility.
 * @param {() => void} props.onClose - Closes sheet.
 * @param {number} props.resultCount - Current matched product count.
 * @param {object} props.filterProps - Props forwarded to FilterSidebar.
 * @returns {JSX.Element} Slide-up filter sheet.
 */
export function MobileFilterSheet({ isOpen, onClose, resultCount, filterProps }) {
  const overlayRef = useRef(null);
  const sheetRef = useRef(null);
  const dragRef = useRef({ active: false, startY: 0, startTime: 0, deltaY: 0 });

  useDialogA11y({
    isOpen,
    overlayRef,
    panelRef: sheetRef,
    onClose,
  });

  const handleDragStart = (event) => {
    if (event.button && event.button !== 0) return;
    if (event.target instanceof HTMLElement && event.target.closest('button')) return;

    dragRef.current = {
      active: true,
      startY: event.clientY,
      startTime: performance.now(),
      deltaY: 0,
    };

    if (sheetRef.current) {
      sheetRef.current.style.transition = 'none';
      sheetRef.current.setPointerCapture?.(event.pointerId);
    }
  };

  const handleDragMove = (event) => {
    if (!dragRef.current.active || !sheetRef.current) return;
    const dy = Math.max(0, event.clientY - dragRef.current.startY);
    dragRef.current.deltaY = dy;
    sheetRef.current.style.transform = `translateY(${dy}px)`;
  };

  const handleDragEnd = (event) => {
    if (!dragRef.current.active) return;
    const { deltaY, startTime } = dragRef.current;
    dragRef.current.active = false;

    const sheetEl = sheetRef.current;
    if (!sheetEl) return;

    sheetEl.releasePointerCapture?.(event.pointerId);

    const elapsed = Math.max(1, performance.now() - startTime);
    const velocity = deltaY / elapsed;
    const sheetHeight = sheetEl.getBoundingClientRect().height || 400;
    const shouldDismiss =
      deltaY > sheetHeight * DISMISS_DISTANCE_RATIO ||
      (velocity > FLICK_VELOCITY_PX_PER_MS && deltaY > 32);

    sheetEl.style.removeProperty('transform');

    if (shouldDismiss) {
      sheetEl.style.transition = 'transform 250ms var(--ease-in)';
      onClose();
    } else {
      sheetEl.style.transition = 'transform 280ms var(--ease-spring)';
    }
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 flex items-end bg-black/70 lg:hidden ${
        isOpen
          ? 'pointer-events-auto opacity-100 backdrop-blur-sm'
          : 'pointer-events-none opacity-0'
      }`}
      style={{
        visibility: isOpen ? 'visible' : 'hidden',
        transition: isOpen
          ? 'opacity var(--dur-medium) var(--ease-out), visibility 0s linear 0s'
          : 'opacity 250ms var(--ease-in), visibility 0s linear 250ms',
      }}
      role="dialog"
      aria-modal={isOpen ? 'true' : undefined}
      aria-hidden={!isOpen}
      aria-label="Mobile product filters"
      onClick={onClose}
    >
      <div
        ref={sheetRef}
        tabIndex={-1}
        className={`flex max-h-[85vh] w-full flex-col rounded-t-[20px] border-t border-border bg-surface shadow-2xl ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{
          transition: isOpen
            ? 'transform var(--dur-medium) var(--ease-out)'
            : 'transform 250ms var(--ease-in)',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Drag Handle + Header */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="cursor-grab touch-none select-none border-b border-border px-5 pb-4 pt-3 active:cursor-grabbing"
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-pill bg-border" aria-hidden="true" />
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-text">Filters & Sort</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="flex h-9 w-9 items-center justify-center rounded-control text-text-muted hover:bg-surface-2 hover:text-text"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <FilterSidebar {...filterProps} />
        </div>

        <div className="border-t border-border p-4">
          <Button fullWidth onClick={onClose}>
            Show {resultCount} products
          </Button>
        </div>
      </div>
    </div>
  );
}
