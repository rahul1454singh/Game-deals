/**
 * @file src/controllers/auth.controller.js
 * @description Zustand store for mock user authentication, validation, and session state.
 * @layer Controller
 * @usedBy AccountPage, AccountOrdersPage, LoginFormView, LoginSplitPanelView, CheckoutEntryStepView, and SiteHeaderView.
 */

import { create } from 'zustand';
import { validateAuthCredentials } from '../models/user.model.js';
import {
  getPersistedSession,
  signInWithEmail,
  signOutSession,
  signUpWithEmail,
} from '../services/auth.service.js';

export const useAuthController = create((set) => ({
  user: getPersistedSession(),
  isLoading: false,
  error: '',
  fieldErrors: {},

  /**
   * Clears authentication errors and field-level messages.
   * @returns {void}
   */
  clearErrors: () => set({ error: '', fieldErrors: {} }),

  /**
   * Authenticates a user using email and password after model validation.
   * @param {{ email: string, password: string }} credentials - Login form fields.
   * @returns {Promise<boolean>} True on login success.
   */
  signIn: async (credentials) => {
    const validation = validateAuthCredentials(credentials, false);
    if (!validation.valid) {
      set({ fieldErrors: validation.errors, error: '' });
      return false;
    }

    set({ isLoading: true, error: '', fieldErrors: {} });
    try {
      const user = await signInWithEmail(credentials);
      set({ user, isLoading: false });
      return true;
    } catch (err) {
      set({ error: err.message || 'Sign in failed.', isLoading: false });
      return false;
    }
  },

  /**
   * Registers a new mock account after model validation.
   * @param {{ name: string, email: string, password: string }} payload - Registration form fields.
   * @returns {Promise<boolean>} True on signup success.
   */
  signUp: async (payload) => {
    const validation = validateAuthCredentials(payload, true);
    if (!validation.valid) {
      set({ fieldErrors: validation.errors, error: '' });
      return false;
    }

    set({ isLoading: true, error: '', fieldErrors: {} });
    try {
      const user = await signUpWithEmail(payload);
      set({ user, isLoading: false });
      return true;
    } catch (err) {
      set({ error: err.message || 'Could not create account.', isLoading: false });
      return false;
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
   * Logs out the current user and clears session storage.
   * @returns {void}
   */
  signOut: () => {
    signOutSession();
    set({ user: null, error: '', fieldErrors: {} });
  },
}));
