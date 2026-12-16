/**
 * @file src/controllers/auth.controller.js
 * @description Zustand store for unified authentication (Customer & Admin), validation, and session hydration.
 * @layer Controller
 * @usedBy AccountPage, AdminPage, AccountOrdersPage, LoginFormView, CheckoutEntryStepView, and SiteHeaderView.
 */

import { create } from 'zustand';
import { validateAuthCredentials } from '../models/user.model.js';
import {
  fetchCurrentSession,
  getPersistedSession,
  signInWithEmail,
  signOutSession,
  signUpWithEmail,
} from '../services/auth.service.js';

export const useAuthController = create((set) => ({
  user: getPersistedSession(),
  isLoading: false,
  error: '',
  errorCode: '',
  captchaRequired: false,
  fieldErrors: {},

  /**
   * Clears authentication errors and field-level messages.
   * @returns {void}
   */
  clearErrors: () => set({ error: '', errorCode: '', captchaRequired: false, fieldErrors: {} }),

  /**
   * Re-verifies active session token against backend `/api/auth/me` when available.
   * @returns {Promise<import('../models/user.model.js').UserProfile|null>} Current user or null.
   */
  refreshSession: async () => {
    const user = await fetchCurrentSession();
    set({ user });
    return user;
  },

  /**
   * Authenticates a Customer or Admin using email and password after model validation.
   * Returns the authenticated user profile on success, or null on failure.
   * @param {{ email: string, password: string }} credentials - Login form fields.
   * @returns {Promise<import('../models/user.model.js').UserProfile|null>} Authenticated user or null.
   */
  signIn: async (credentials) => {
    const validation = validateAuthCredentials(credentials, false);
    if (!validation.valid) {
      set({ fieldErrors: validation.errors, error: '', errorCode: '', captchaRequired: false });
      return null;
    }

    set({ isLoading: true, error: '', errorCode: '', captchaRequired: false, fieldErrors: {} });
    try {
      const user = await signInWithEmail(credentials);
      set({ user, isLoading: false, errorCode: '', captchaRequired: false });
      return user;
    } catch (err) {
      set({
        error: err.message || 'Sign in failed.',
        errorCode: err.code || '',
        captchaRequired: Boolean(err?.captchaRequired),
        isLoading: false,
      });
      return null;
    }
  },

  /**
   * Registers a new customer account after model validation.
   * @param {{ name: string, email: string, password: string }} payload - Registration form fields.
   * @returns {Promise<import('../models/user.model.js').UserProfile|null>} Newly created user or null.
   */
  signUp: async (payload) => {
    const validation = validateAuthCredentials(payload, true);
    if (!validation.valid) {
      set({ fieldErrors: validation.errors, error: '' });
      return null;
    }

    set({ isLoading: true, error: '', fieldErrors: {} });
    try {
      const user = await signUpWithEmail(payload);
      set({ user, isLoading: false });
      return user;
    } catch (err) {
      set({ error: err.message || 'Could not create account.', isLoading: false });
      return null;
    }
  },

  /**
   * Notifies the user that Google OAuth is not yet integrated in this storefront build.
   * @returns {Promise<boolean>} Always false so no fake user profile is signed in.
   */
  signInWithGoogle: async () => {
    set({
      isLoading: false,
      fieldErrors: {},
      error: '',
    });
    return false;
  },

  /**
   * Logs out the current user and clears session and JWT storage.
   * @returns {void}
   */
  signOut: () => {
    signOutSession();
    set({ user: null, error: '', errorCode: '', captchaRequired: false, fieldErrors: {} });
  },
}));
