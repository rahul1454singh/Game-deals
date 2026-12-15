/**
 * @file src/services/auth.service.js
 * @description Mock frontend authentication service with localStorage session & user persistence.
 * @layer Service
 * @usedBy AuthController.
 */

import { SERVICE_SIMULATION, STORAGE_KEYS } from '../constants/app-config.constant.js';
import { readStorage, removeStorage, writeStorage } from './local-storage.service.js';

/**
 * Simulates async auth latency between 300ms and 600ms.
 * @returns {Promise<void>} Resolves after simulated delay.
 */
function simulateAuthLatency() {
  const { MIN_LATENCY_MS, MAX_LATENCY_MS } = SERVICE_SIMULATION;
  const delay = Math.floor(MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS));
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Returns the currently persisted mock user session if present.
 * @returns {import('../models/user.model.js').UserProfile|null} Active user profile or null.
 */
export function getPersistedSession() {
  return readStorage(STORAGE_KEYS.USER_SESSION, null);
}

/**
 * Signs in an existing user or demo account via email and password.
 * @param {{ email: string, password: string }} credentials - Login credentials.
 * @returns {Promise<import('../models/user.model.js').UserProfile>} Authenticated user profile.
 */
export async function signInWithEmail({ email, password }) {
  await simulateAuthLatency();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readStorage(STORAGE_KEYS.REGISTERED_USERS, []);
  const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (matched && matched.password !== password) {
    throw new Error('Incorrect password for this account.');
  }

  const profile = matched
    ? {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        provider: 'email',
        createdAt: matched.createdAt,
      }
    : {
        id: `usr-${Date.now()}`,
        name: normalizedEmail.split('@')[0],
        email: normalizedEmail,
        provider: 'email',
        createdAt: new Date().toISOString(),
      };

  writeStorage(STORAGE_KEYS.USER_SESSION, profile);
  return profile;
}

/**
 * Creates a new mock user account and starts an authenticated session.
 * @param {{ name: string, email: string, password: string }} payload - Registration details.
 * @returns {Promise<import('../models/user.model.js').UserProfile>} Newly registered user profile.
 */
export async function signUpWithEmail({ name, email, password }) {
  await simulateAuthLatency();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readStorage(STORAGE_KEYS.REGISTERED_USERS, []);

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  const newUserRecord = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    password,
    provider: 'email',
    createdAt: new Date().toISOString(),
  };

  writeStorage(STORAGE_KEYS.REGISTERED_USERS, [...users, newUserRecord]);

  const publicProfile = {
    id: newUserRecord.id,
    name: newUserRecord.name,
    email: newUserRecord.email,
    provider: 'email',
    createdAt: newUserRecord.createdAt,
  };
  writeStorage(STORAGE_KEYS.USER_SESSION, publicProfile);
  return publicProfile;
}

/**
 * Simulates Google OAuth login for frontend demo flows.
 * @returns {Promise<import('../models/user.model.js').UserProfile>} Mock Google user profile.
 */
export async function signInWithGoogleMock() {
  await simulateAuthLatency();
  const profile = {
    id: 'usr-google-demo',
    name: 'Kiran Bajracharya',
    email: 'kiran.setup@gmail.com',
    provider: 'google',
    createdAt: new Date().toISOString(),
  };
  writeStorage(STORAGE_KEYS.USER_SESSION, profile);
  return profile;
}

/**
 * Clears the persisted user session from localStorage.
 * @returns {void}
 */
export function signOutSession() {
  removeStorage(STORAGE_KEYS.USER_SESSION);
}
