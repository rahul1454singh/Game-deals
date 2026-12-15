/**
 * @file src/services/spin-game.service.js
 * @description Service layer reading static spinWheel.data.json config and persisting Spin-the-Board coupons, 1-hour cooldowns, and won prizes in localStorage.
 * @layer Service
 * @usedBy SpinGameController.
 */

import { STORAGE_KEYS } from '../constants/app-config.constant.js';
import spinWheelData from '../data/spinWheel.data.json';
import { createDefaultSpinState, evaluateTrialSpinStatus } from '../models/spin-game.model.js';
import { readStorage, writeStorage } from './local-storage.service.js';

/**
 * Returns static Spin-the-Board config (trial coupon, paid tiers, and wheel segments).
 * @returns {{
 *   trialCoupon: object,
 *   paidTiers: Array<object>,
 *   wheelSegments: Array<import('../models/spin-game.model.js').SpinSegment>,
 * }} Spin wheel configuration.
 */
export function getSpinConfigSync() {
  return {
    trialCoupon: spinWheelData?.trialCoupon || {},
    paidTiers: Array.isArray(spinWheelData?.paidTiers) ? spinWheelData.paidTiers : [],
    wheelSegments: Array.isArray(spinWheelData?.wheelSegments) ? spinWheelData.wheelSegments : [],
  };
}

/**
 * Reads persisted Spin-the-Board state from localStorage, normalizing expired 1-hour cooldowns cleanly.
 * @returns {import('../models/spin-game.model.js').SpinGamePersistedState} Validated spin game state.
 */
export function readPersistedSpinState() {
  const raw = readStorage(STORAGE_KEYS.SPIN_GAME_STATE, null);
  const base = createDefaultSpinState();
  if (!raw || typeof raw !== 'object') {
    return base;
  }

  const merged = {
    ...base,
    ...raw,
    unlockedPaidCoupons: Array.isArray(raw.unlockedPaidCoupons) ? raw.unlockedPaidCoupons : [],
    wonPrizes: Array.isArray(raw.wonPrizes) ? raw.wonPrizes : [],
  };

  const trialStatus = evaluateTrialSpinStatus(merged);
  if (!trialStatus.cooldownActive && merged.trialCooldownUntil !== null) {
    merged.trialCouponClaimed = false;
    merged.trialSpinsRemaining = 0;
    merged.trialCooldownUntil = null;
  }

  return merged;
}

/**
 * Persists Spin-the-Board state to localStorage.
 * @param {import('../models/spin-game.model.js').SpinGamePersistedState} state - Spin game state to save.
 * @returns {boolean} True when persisted successfully.
 */
export function writePersistedSpinState(state) {
  return writeStorage(STORAGE_KEYS.SPIN_GAME_STATE, state);
}
