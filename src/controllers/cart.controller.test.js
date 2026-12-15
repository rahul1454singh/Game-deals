/**
 * @file src/controllers/cart.controller.test.js
 * @description Unit tests for CartController stock limits, quantity updates, removal, subtotal calculation, and automatic Free Games tier enforcement.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { STORAGE_KEYS } from '../constants/app-config.constant.js';
import freeGamesData from '../data/freeGames.data.json';
import { useCartController } from './cart.controller.js';
import { useToastController } from './toast.controller.js';

const mockProduct = {
  id: 'prod-test-kb',
  slug: 'test-keyboard',
  categorySlug: 'keyboard',
  name: 'Test Mechanical Keyboard',
  brand: 'Ajazz',
  price: 5000,
  stock: 10,
  visualTheme: 'violet-keyboard',
  variants: [{ id: 'var-blk', label: 'Black', stock: 3, priceDelta: 500 }],
};

const lowPriceAccessory = {
  id: 'prod-test-cable',
  slug: 'test-cable',
  categorySlug: 'cable',
  name: 'Test Coiled Cable',
  brand: 'Ajazz',
  price: 2500,
  stock: 5,
  visualTheme: 'violet-cable',
  variants: [{ id: 'var-cbl', label: 'Black', stock: 5, priceDelta: 0 }],
};

const highPriceMonitor = {
  id: 'prod-test-mon',
  slug: 'test-monitor',
  categorySlug: 'monitor',
  name: 'Test 165Hz Monitor',
  brand: 'BenQ',
  price: 32000,
  stock: 4,
  visualTheme: 'violet-monitor',
  variants: [{ id: 'var-mon', label: '27-inch', stock: 4, priceDelta: 0 }],
};

const tier1Game = freeGamesData.games.find((g) => g.tier === 1);
const tier2Game = freeGamesData.games.find((g) => g.tier === 2);
const tier3Game = freeGamesData.games.find((g) => g.tier === 3);

describe('cart.controller', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useCartController.getState().clearCart();
    useToastController.getState().dismissToast();
  });

  it('adds items respecting variant priceDelta and max stock ceiling', () => {
    const store = useCartController.getState();
    const added = store.addItem(mockProduct, mockProduct.variants[0], 2);
    expect(added).toBe(true);

    let totals = useCartController.getState().getTotals();
    expect(totals.itemCount).toBe(2);
    expect(totals.subtotal).toBe(11000);
    expect(totals.paidSubtotal).toBe(11000);

    // Attempting to add 5 more clamps at variant maxStock (3)
    store.addItem(mockProduct, mockProduct.variants[0], 5);
    totals = useCartController.getState().getTotals();
    expect(totals.itemCount).toBe(3);
    expect(totals.subtotal).toBe(16500);
  });

  it('rejects out-of-stock products', () => {
    const soldOutProduct = {
      ...mockProduct,
      stock: 0,
      variants: [{ id: 'v0', label: 'OOS', stock: 0 }],
    };
    const added = useCartController
      .getState()
      .addItem(soldOutProduct, soldOutProduct.variants[0], 1);
    expect(added).toBe(false);
    expect(useCartController.getState().items).toHaveLength(0);
  });

  it('removes item when quantity is updated below 1', () => {
    const store = useCartController.getState();
    store.addItem(mockProduct, mockProduct.variants[0], 1);
    const key = useCartController.getState().items[0].key;

    store.updateQuantity(key, 0);
    expect(useCartController.getState().items).toHaveLength(0);
  });

  it('unlocks, persists, swaps, and automatically removes free games across NPR thresholds', () => {
    const store = useCartController.getState();

    // Below NPR 5,000 -> locked
    store.addItem(lowPriceAccessory, lowPriceAccessory.variants[0], 1); // NPR 2,500
    expect(store.selectFreeGame(tier1Game.id)).toEqual({ ok: false, reason: 'locked' });

    // Reach NPR 5,500 (Tier 1) -> claim Tier 1 game, block Tier 2 game
    store.addItem(mockProduct, mockProduct.variants[0], 1); // +5,500 => NPR 8,000
    expect(store.selectFreeGame(tier2Game.id)).toEqual({ ok: false, reason: 'locked' });
    expect(store.selectFreeGame(tier1Game.id)).toEqual({ ok: true, action: 'added' });
    expect(useCartController.getState().selectedFreeGames.map((g) => g.id)).toEqual([tier1Game.id]);

    // Persisted in localStorage
    const persisted = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.FREE_GAMES));
    expect(persisted).toHaveLength(1);
    expect(persisted[0].id).toBe(tier1Game.id);

    // Upgrade to Tier 3 (add 32,000 monitor -> NPR 40,000) -> claim a Tier 3 AAA game too
    store.addItem(highPriceMonitor, highPriceMonitor.variants[0], 1);
    expect(store.selectFreeGame(tier1Game.id)).toEqual({ ok: false, reason: 'duplicate' });
    expect(store.selectFreeGame(tier3Game.id)).toEqual({ ok: true, action: 'added' });
    expect(useCartController.getState().selectedFreeGames).toHaveLength(2);

    // Remove monitor -> subtotal drops to NPR 8,000 (Tier 1) -> Tier 3 AAA game removed automatically
    const monitorKey = useCartController
      .getState()
      .items.find((i) => i.productId === highPriceMonitor.id).key;
    store.removeItem(monitorKey);

    expect(useCartController.getState().selectedFreeGames.map((g) => g.id)).toEqual([tier1Game.id]);
    expect(useCartController.getState().freeGameNotice?.type).toBe('warning');
    expect(useCartController.getState().freeGameNotice?.message).toContain(tier3Game.title);
    expect(useToastController.getState().isOpen).toBe(true);

    // Remove keyboard -> subtotal drops to NPR 2,500 (Tier 0) -> Tier 1 game removed automatically
    const kbKey = useCartController
      .getState()
      .items.find((i) => i.productId === mockProduct.id).key;
    store.removeItem(kbKey);
    expect(useCartController.getState().selectedFreeGames).toHaveLength(0);
    expect(useCartController.getState().freeGameNotice?.message).toContain('NPR 5,000');
  });

  it('allows toggling test-unlock on Hollow Knight at NPR 0 and enforces strict rules when locked back', () => {
    const store = useCartController.getState();

    // Initially cleared in beforeEach -> locked at NPR 0
    expect(store.selectFreeGame(tier1Game.id)).toEqual({ ok: false, reason: 'locked' });

    // Enable test unlock for Hollow Knight
    expect(store.toggleTestUnlockGame('game-hollow-knight')).toBe(true);
    expect(store.selectFreeGame('game-hollow-knight')).toEqual({ ok: true, action: 'added' });
    expect(useCartController.getState().selectedFreeGames.map((g) => g.id)).toEqual([
      'game-hollow-knight',
    ]);

    // Other Tier 1 games remain locked at NPR 0
    const anotherTier1 = freeGamesData.games.find(
      (g) => g.tier === 1 && g.id !== 'game-hollow-knight'
    );
    expect(store.selectFreeGame(anotherTier1.id)).toEqual({ ok: false, reason: 'locked' });

    // Locking test game back at NPR 0 auto-removes Hollow Knight with notice
    expect(store.toggleTestUnlockGame('game-hollow-knight')).toBe(false);
    expect(useCartController.getState().selectedFreeGames).toHaveLength(0);
    expect(useCartController.getState().freeGameNotice?.type).toBe('warning');
  });
});
