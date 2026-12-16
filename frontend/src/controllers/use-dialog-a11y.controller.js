/**
 * @file src/controllers/use-dialog-a11y.controller.js
 * @description Dialog accessibility hook providing native inert toggling, Escape dismissal, Tab focus trapping, and focus restoration.
 * @layer Controller
 * @usedBy CartDrawerView, MobileMenuDrawerView, MobileFilterSheetView, ModalView, and SearchModalView.
 */

import { useEffect, useRef } from 'react';

let activeScrollLockCount = 0;
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';
let savedHtmlOverflow = '';

/**
 * Acquires a reference-counted background page scroll lock so stacked modals never unlock scrolling early.
 * @returns {void}
 */
function acquireScrollLock() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (activeScrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    savedBodyPaddingRight = document.body.style.paddingRight;
    savedHtmlOverflow = document.documentElement.style.overflow;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      const computedPad = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${computedPad + scrollbarWidth}px`;
    }
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  activeScrollLockCount += 1;
}

/**
 * Releases one scroll lock reference and restores original page overflow when no dialogs remain open.
 * @returns {void}
 */
function releaseScrollLock() {
  if (typeof document === 'undefined') return;
  activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);
  if (activeScrollLockCount === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    document.body.style.paddingRight = savedBodyPaddingRight;
  }
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Returns visible, tabbable elements inside a dialog container.
 * @param {HTMLElement|null} container - Dialog panel DOM element.
 * @returns {HTMLElement[]} Focusable elements in DOM order.
 */
function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
  );
}

/**
 * Manages dialog `inert` state, Escape key close, focus trapping, and restoring focus to the opener.
 * @param {object} params - Hook parameters.
 * @param {boolean} params.isOpen - Whether the dialog is open.
 * @param {import('react').MutableRefObject<HTMLElement|null>} params.overlayRef - Root overlay container ref (receives `inert`).
 * @param {import('react').MutableRefObject<HTMLElement|null>} params.panelRef - Dialog panel container ref (traps focus).
 * @param {() => void} params.onClose - Callback invoked on Escape key.
 * @param {import('react').MutableRefObject<HTMLElement|null>} [params.initialFocusRef] - Optional preferred initial focus target.
 * @param {boolean} [params.isPaused=false] - Temporarily pauses inert/key handling when a nested modal stacks above.
 * @returns {void}
 */
export function useDialogA11y({
  isOpen,
  overlayRef,
  panelRef,
  onClose,
  initialFocusRef = null,
  isPaused = false,
}) {
  const openerRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [isOpen]);

  useEffect(() => {
    const overlayEl = overlayRef.current;
    if (overlayEl) {
      overlayEl.inert = !isOpen || isPaused;
    }
  }, [isOpen, isPaused, overlayRef]);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      const rafId = requestAnimationFrame(() => {
        const target =
          initialFocusRef?.current || getFocusableElements(panelRef.current)[0] || panelRef.current;
        if (target && typeof target.focus === 'function') {
          target.focus({ preventScroll: true });
        }
      });

      wasOpenRef.current = true;
      return () => cancelAnimationFrame(rafId);
    }

    if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected && typeof opener.focus === 'function') {
        requestAnimationFrame(() => opener.focus({ preventScroll: true }));
      }
    }

    return undefined;
  }, [isOpen, panelRef, initialFocusRef]);

  useEffect(() => {
    if (!isOpen || isPaused) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusables = getFocusableElements(panelRef.current);
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isPaused, onClose, panelRef]);
}
