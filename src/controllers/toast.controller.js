/**
 * @file src/controllers/toast.controller.js
 * @description Zustand store for transient toast notifications with hover pause/resume timer and synced countdown duration.
 * @layer Controller
 * @usedBy ToastView, CartController, ProductDetailPage, and AccountPage.
 */

import { create } from 'zustand';
import { SERVICE_SIMULATION } from '../constants/app-config.constant.js';

let toastAutoDismissTimer = null;
let toastStartedAt = 0;
let toastRemainingMs = SERVICE_SIMULATION.TOAST_DURATION_MS;

/**
 * Clears any pending toast auto-dismiss timer cleanly.
 * @returns {void}
 */
function clearActiveTimer() {
  if (toastAutoDismissTimer !== null) {
    clearTimeout(toastAutoDismissTimer);
    toastAutoDismissTimer = null;
  }
}

export const useToastController = create((set, get) => ({
  toast: null,
  isOpen: false,
  isPaused: false,

  /**
   * Displays a toast notification and schedules automatic dismissal.
   * @param {object} payload - Toast display options.
   * @param {string} payload.message - Primary toast message.
   * @param {'success'|'error'|'info'} [payload.type='info'] - Visual tone.
   * @param {string} [payload.actionLabel] - Optional button label (e.g., "View Cart").
   * @param {() => void} [payload.onAction] - Callback executed when action button is clicked.
   * @returns {void}
   */
  showToast: ({ message, type = 'info', actionLabel = '', onAction = null }) => {
    clearActiveTimer();
    const id = Date.now();
    toastRemainingMs = SERVICE_SIMULATION.TOAST_DURATION_MS;
    toastStartedAt = Date.now();

    set({
      toast: { id, message, type, actionLabel, onAction },
      isOpen: true,
      isPaused: false,
    });

    toastAutoDismissTimer = setTimeout(() => {
      if (get().toast?.id === id) {
        set({ isOpen: false });
      }
      toastAutoDismissTimer = null;
    }, toastRemainingMs);
  },

  /**
   * Pauses the auto-dismiss countdown while the user hovers or focuses the toast.
   * @returns {void}
   */
  pauseToast: () => {
    const { isOpen, isPaused } = get();
    if (!isOpen || isPaused) return;
    clearActiveTimer();
    const elapsed = Date.now() - toastStartedAt;
    toastRemainingMs = Math.max(120, toastRemainingMs - elapsed);
    set({ isPaused: true });
  },

  /**
   * Resumes the auto-dismiss countdown for the remaining duration.
   * @returns {void}
   */
  resumeToast: () => {
    const { isOpen, isPaused, toast } = get();
    if (!isOpen || !isPaused || !toast) return;
    clearActiveTimer();
    toastStartedAt = Date.now();
    const activeId = toast.id;
    set({ isPaused: false });

    toastAutoDismissTimer = setTimeout(() => {
      if (get().toast?.id === activeId) {
        set({ isOpen: false });
      }
      toastAutoDismissTimer = null;
    }, toastRemainingMs);
  },

  /**
   * Immediately starts hiding the visible toast notification.
   * @returns {void}
   */
  dismissToast: () => {
    clearActiveTimer();
    set({ isOpen: false, isPaused: false });
  },
}));
