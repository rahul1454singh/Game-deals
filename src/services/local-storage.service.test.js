/**
 * @file src/services/local-storage.service.test.js
 * @description Unit tests verifying JSON storage helpers and one-time legacy key migration to gamedeals_* keys.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { migrateLegacyStorageKeys, readStorage, writeStorage } from './local-storage.service.js';

describe('local-storage.service', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('migrates legacy storage keys into gamedeals_* once without overwriting newer data', () => {
    const legacyCartKey = ['dope', 'tech_cart_v1'].join('');
    const legacyThemeKey = ['hex', 'gear_theme_v1'].join('');

    window.localStorage.setItem(legacyCartKey, JSON.stringify([{ key: 'item-1', quantity: 2 }]));
    window.localStorage.setItem(legacyThemeKey, JSON.stringify('light'));
    // Pre-existing newer gamedeals_theme_v1 must win over legacy value
    window.localStorage.setItem('gamedeals_theme_v1', JSON.stringify('dark'));

    const migratedCount = migrateLegacyStorageKeys();

    expect(migratedCount).toBe(1);
    expect(readStorage('gamedeals_cart_v1', [])).toEqual([{ key: 'item-1', quantity: 2 }]);
    expect(readStorage('gamedeals_theme_v1', 'light')).toBe('dark');
    expect(window.localStorage.getItem(legacyCartKey)).toBeNull();
    expect(window.localStorage.getItem(legacyThemeKey)).toBeNull();
  });

  it('reads and writes JSON values safely', () => {
    expect(writeStorage('gamedeals_orders_v1', [{ orderNumber: 'GD-2026-1001' }])).toBe(true);
    expect(readStorage('gamedeals_orders_v1', [])).toEqual([{ orderNumber: 'GD-2026-1001' }]);
  });
});
