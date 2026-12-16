/**
 * @file src/services/api.service.js
 * @description Centralized Axios HTTP client communicating with the Express/MongoDB backend with automatic JWT headers, rate-limit handling, and offline/setup detection.
 * @layer Service
 * @usedBy AuthService, ProductService, FreeGamesService, OrderService, PaymentService, and AdminService.
 */

import axios from 'axios';
import { STORAGE_KEYS } from '../constants/app-config.constant.js';
import { readStorage, removeStorage, writeStorage } from './local-storage.service.js';

function isLoopbackHost(hostname = '') {
  const normalized = String(hostname).replace(/^\[|\]$/g, '').toLowerCase();
  return normalized === 'localhost' || normalized === '127.0.0.1' || normalized === '::1';
}

/**
 * Resolves the active API base URL, falling back to Vite's local `/api` & `/uploads` proxy
 * when running in local Vite dev on loopback even if `.env` sets a remote LAN staging URL.
 * @param {object} [options={}] - Optional resolution overrides for testing.
 * @returns {string} Base URL without trailing slash, or empty string for same-origin/proxy requests.
 */
export function resolveApiBaseUrl({
  configuredUrl = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_URL : '',
  isDev = typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV),
  currentHostname = typeof window !== 'undefined' ? window.location?.hostname : '',
} = {}) {
  const normalized = configuredUrl ? String(configuredUrl).trim().replace(/\/$/, '') : '';
  if (!normalized) return '';

  if (isDev && currentHostname && isLoopbackHost(currentHostname)) {
    try {
      const targetHostname = new URL(normalized).hostname;
      if (!isLoopbackHost(targetHostname)) {
        return '';
      }
    } catch {
      return normalized;
    }
  }

  return normalized;
}

const API_BASE_URL = resolveApiBaseUrl();

/**
 * Returns true when running inside a browser environment (skipped in Vitest unit tests unless overridden).
 * @returns {boolean} Whether live backend HTTP calls should be attempted.
 */
export function shouldUseBackendApi() {
  if (typeof window === 'undefined') return false;
  if (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test') return false;
  return true;
}

function readRawSessionStorage(key) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return '';
    return window.sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function writeRawSessionStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    if (value === null || value === undefined || value === '') {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

/**
 * Reads persisted JWT bearer token (tab-scoped sessionStorage takes precedence over localStorage).
 * @returns {string} Token string or empty string.
 */
export function getAuthToken() {
  const sessionToken = readRawSessionStorage(STORAGE_KEYS.AUTH_TOKEN);
  if (sessionToken) return sessionToken;
  const token = readStorage(STORAGE_KEYS.AUTH_TOKEN, '');
  return typeof token === 'string' ? token : '';
}

/**
 * Saves or clears JWT bearer token.
 * Admin tokens use `sessionOnly: true` (sessionStorage) so closing the browser tab logs Admin out.
 * @param {string|null} token - JWT string or null to clear.
 * @param {{ sessionOnly?: boolean }} [options={}] - Storage scoping options.
 * @returns {void}
 */
export function setAuthToken(token, { sessionOnly = false } = {}) {
  if (!token) {
    writeRawSessionStorage(STORAGE_KEYS.AUTH_TOKEN, null);
    removeStorage(STORAGE_KEYS.AUTH_TOKEN);
    return;
  }

  if (sessionOnly) {
    writeRawSessionStorage(STORAGE_KEYS.AUTH_TOKEN, token);
    removeStorage(STORAGE_KEYS.AUTH_TOKEN);
    return;
  }

  writeRawSessionStorage(STORAGE_KEYS.AUTH_TOKEN, null);
  writeStorage(STORAGE_KEYS.AUTH_TOKEN, token);
}

/**
 * Resolves a media path (including backend `/uploads/...` images) against `VITE_API_URL` when hosted across origins.
 * @param {string} src - Raw image URL or path.
 * @returns {string} Resolved URL usable inside `<img>` tags.
 */
export function resolveMediaUrl(src) {
  const trimmed = typeof src === 'string' ? src.trim() : '';
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') && API_BASE_URL) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 45000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
      const abortErr = new Error('Request cancelled.');
      abortErr.name = 'AbortError';
      return Promise.reject(abortErr);
    }

    const response = error?.response;
    if (!response) {
      if (error?.code === 'ECONNABORTED') {
        const timeoutErr = new Error(
          'Database request timed out waiting for MongoDB Atlas. Please click Refresh Data again.'
        );
        timeoutErr.isTimeout = true;
        timeoutErr.isBackendUnavailable = false;
        return Promise.reject(timeoutErr);
      }
      const netErr = new Error('Backend server is unreachable.');
      netErr.isBackendUnavailable = true;
      return Promise.reject(netErr);
    }

    const serverData = response.data || {};
    const status = response.status;
    const message =
      serverData.error ||
      (status === 429
        ? 'Too many attempts. Please wait a few minutes before trying again.'
        : `Request failed with status ${status}.`);

    const normalized = new Error(message);
    normalized.status = status;
    normalized.code = serverData.code || '';
    if (serverData.captchaRequired) {
      normalized.captchaRequired = true;
    }
    if (status === 503 || status >= 502 || (status === 500 && !serverData.error)) {
      normalized.isBackendUnavailable = true;
    }
    return Promise.reject(normalized);
  }
);

/**
 * Sends a typed JSON request to backend `/api/...` endpoints using the shared Axios client.
 * @param {string} path - API path starting with `/api`.
 * @param {object} [options={}] - Request options.
 * @param {'GET'|'POST'|'PUT'|'PATCH'|'DELETE'} [options.method='GET'] - HTTP method.
 * @param {object|null} [options.body=null] - JSON request body.
 * @param {AbortSignal} [options.signal] - Optional abort signal.
 * @param {string} [options.token] - Optional explicit bearer token override.
 * @param {Record<string, string>} [options.headers] - Optional extra request headers.
 * @returns {Promise<any>} Parsed JSON response payload.
 */
export async function apiRequest(
  path,
  { method = 'GET', body = null, signal, token, timeout, headers = {} } = {}
) {
  const reqHeaders = { ...headers };
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await apiClient.request({
    url: path,
    method,
    data: body !== null && body !== undefined ? body : undefined,
    signal,
    ...(Number.isFinite(timeout) ? { timeout } : {}),
    headers: reqHeaders,
  });
  return response.data;
}

/**
 * Uploads image files using `multipart/form-data` via Axios (supports up to 6 images per product).
 * @param {string} path - Upload API endpoint (e.g. `/api/admin/upload`).
 * @param {File[]} files - Selected browser File objects.
 * @param {string} [fieldName='images'] - Form field name expected by Multer.
 * @param {Record<string, string>} [params={}] - Optional query params (`type`, `brandSlug`, `itemSlug`).
 * @returns {Promise<any>} Upload response containing saved image URLs.
 */
export async function uploadFilesRequest(path, files, fieldName = 'images', params = {}) {
  const formData = new FormData();
  for (const file of files) {
    formData.append(fieldName, file);
  }

  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim()) {
      query.set(key, String(value).trim());
    }
  });
  const qs = query.toString();
  const targetUrl = qs ? `${path}?${qs}` : path;

  const response = await apiClient.post(targetUrl, formData, {
    timeout: 60000,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

/**
 * Checks backend and MongoDB Atlas connection status.
 * @returns {Promise<{ ok: boolean, dbConnected: boolean, paymentMode?: string }>} Health payload.
 */
export async function fetchBackendHealth() {
  try {
    return await apiRequest('/api/health');
  } catch {
    return { ok: false, dbConnected: false };
  }
}
