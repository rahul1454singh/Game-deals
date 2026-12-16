/**
 * @file src/controllers/use-captcha-challenge.js
 * @description Shared theme-reactive hook managing SVG CAPTCHA fetching, refresh, and inline error state.
 * @layer Controller
 * @usedBy AdminLoginGate and LoginForm.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchAuthCaptcha } from '../services/auth.service.js';
import { useThemeController } from './theme.controller.js';

/**
 * Manages a theme-synchronized server CAPTCHA challenge lifecycle.
 * Automatically loads when `enabled` becomes true and refreshes when the site theme changes.
 * @param {{ enabled?: boolean }} [options={}] - Hook options.
 * @returns {object} CAPTCHA state and handlers.
 */
export function useCaptchaChallenge({ enabled = true } = {}) {
  const theme = useThemeController((s) => s.theme);
  const [captcha, setCaptcha] = useState(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaFetchError, setCaptchaFetchError] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const latestThemeRef = useRef(theme);
  latestThemeRef.current = theme;

  const loadCaptcha = useCallback(async (overrideTheme) => {
    const targetTheme = overrideTheme || latestThemeRef.current;
    const reqId = requestIdRef.current + 1;
    requestIdRef.current = reqId;
    setCaptchaLoading(true);
    setCaptchaFetchError('');
    try {
      const next = await fetchAuthCaptcha(targetTheme);
      if (!mountedRef.current || requestIdRef.current !== reqId) return;
      setCaptcha(next || null);
    } catch (err) {
      if (!mountedRef.current || requestIdRef.current !== reqId) return;
      setCaptcha(null);
      setCaptchaFetchError(err?.message || 'Could not load security code. Click refresh.');
    } finally {
      if (mountedRef.current && requestIdRef.current === reqId) {
        setCaptchaLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    setCaptchaAnswer('');
    loadCaptcha(theme);
  }, [enabled, theme, loadCaptcha]);

  const handleRefreshCaptcha = useCallback(() => {
    setCaptchaAnswer('');
    setCaptchaError('');
    loadCaptcha();
  }, [loadCaptcha]);

  const resetCaptchaState = useCallback(() => {
    setCaptcha(null);
    setCaptchaAnswer('');
    setCaptchaError('');
    setCaptchaFetchError('');
  }, []);

  return {
    theme,
    captcha,
    captchaAnswer,
    setCaptchaAnswer,
    captchaLoading,
    captchaFetchError,
    captchaError,
    setCaptchaError,
    loadCaptcha,
    handleRefreshCaptcha,
    resetCaptchaState,
  };
}
