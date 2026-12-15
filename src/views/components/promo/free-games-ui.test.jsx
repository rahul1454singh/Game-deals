/**
 * @file src/views/components/promo/free-games-ui.test.jsx
 * @description Integration UI tests for FreeGamesPromoBanner, FreeGamesMilestoneBar, FreeGameModal, GameCoverArt fallback, CartDrawer, and OrderSummary.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useCartController } from '../../../controllers/cart.controller.js';
import freeGamesData from '../../../data/freeGames.data.json';
import { OrderSummary } from '../checkout/order-summary.view.jsx';
import { CartDrawer } from '../cart/cart-drawer.view.jsx';
import { CartPage } from '../../pages/cart.page.jsx';
import { FreeGameModal } from './free-game-modal.view.jsx';
import { FreeGamesMilestoneBar } from './free-games-milestone-bar.view.jsx';
import { FreeGamesPromoBanner } from './free-games-promo-banner.view.jsx';
import { GameCoverArt } from './game-cover-art.view.jsx';

const sampleProduct3500 = {
  id: 'prod-3500',
  slug: 'mouse-3500',
  categorySlug: 'mouse',
  name: 'Esports Mouse',
  brand: 'Ajazz',
  price: 3500,
  stock: 5,
  visualTheme: 'violet-mouse',
  variants: [{ id: 'v1', label: 'Black', stock: 5, priceDelta: 0 }],
};

const sampleProduct16000 = {
  id: 'prod-16000',
  slug: 'kb-16000',
  categorySlug: 'keyboard',
  name: 'Pro Keyboard',
  brand: 'Keychron',
  price: 16000,
  stock: 5,
  visualTheme: 'violet-keyboard',
  variants: [{ id: 'v2', label: 'Charcoal', stock: 5, priceDelta: 0 }],
};

describe('Free Games UI Components', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useCartController.getState().clearCart();
    useCartController.getState().closeFreeGameModal();
    useCartController.getState().closeDrawer();
  });

  it('displays dynamic milestone guidance at NPR 3,500 and unlocks Tier 2 Select Free Game CTA at NPR 16,000', () => {
    useCartController.getState().addItem(sampleProduct3500);
    const { rerender } = render(
      <MemoryRouter>
        <FreeGamesMilestoneBar />
      </MemoryRouter>
    );

    expect(screen.getByText(/Add NPR 1,500 more to unlock 1 Free Game!/i)).toBeInTheDocument();

    act(() => {
      useCartController.getState().clearCart();
      useCartController.getState().addItem(sampleProduct16000);
    });
    rerender(
      <MemoryRouter>
        <FreeGamesMilestoneBar />
      </MemoryRouter>
    );

    expect(screen.getByText(/Tier 2 Unlocked! Choose your 1 Free Game/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select Free Game/i })).toBeInTheDocument();
  });

  it('opens FreeGameModal from storefront banner, allows claiming/swapping/removing, and shows lock state for AAA games', () => {
    useCartController.getState().addItem(sampleProduct16000); // Tier 2 (NPR 16,000)

    render(
      <MemoryRouter>
        <FreeGamesPromoBanner variant="home" />
        <FreeGameModal />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Select Free Game/i }));
    expect(
      screen.getByRole('heading', { name: /Choose Your Free Digital Games/i })
    ).toBeInTheDocument();

    // Tier 3 games show lock state at NPR 30,000
    expect(screen.getAllByText(/Unlocks at NPR 30,000/i).length).toBeGreaterThan(0);

    // Select a Tier 2 game inside modal
    const selectButtons = screen.getAllByRole('button', { name: /Select Free Game/i });
    fireEvent.click(selectButtons[selectButtons.length - 1]);
    expect(useCartController.getState().selectedFreeGames).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Remove Pick/i })).toBeInTheDocument();
  });

  it('renders claimed free games with FREE GIFT, NPR 0, crossed-out price, and Change/Remove in CartDrawer and OrderSummary', () => {
    useCartController.getState().addItem(sampleProduct16000);
    const tier2Game = freeGamesData.games.find((g) => g.tier === 2);
    useCartController.getState().selectFreeGame(tier2Game.id);
    useCartController.getState().openDrawer();

    render(
      <MemoryRouter>
        <CartDrawer />
        <OrderSummary
          items={useCartController.getState().items}
          freeGames={useCartController.getState().selectedFreeGames}
          remainingFreePicks={0}
          freeGamesValue={tier2Game.regularPrice}
          pricing={{
            subtotal: 16000,
            discount: 0,
            deliveryFee: 100,
            total: 16100,
            advanceRequired: 0,
          }}
          deliveryZone="inside-valley"
          recipientName="Aarav"
          district="Kathmandu"
          phone="9841234567"
          onChangeFreeGame={vi.fn()}
          onRemoveFreeGame={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getAllByText('FREE GIFT').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('NPR 0').length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getAllByRole('button', {
        name: new RegExp(`Change free game ${tier2Game.title}`, 'i'),
      }).length
    ).toBeGreaterThanOrEqual(2);
  });

  it('renders resilient fallback cover card when cover image fails to load', () => {
    const brokenGame = { ...freeGamesData.games[0], coverImage: '/images/games/non-existent.svg' };
    render(<GameCoverArt game={brokenGame} />);
    const img = screen.getByRole('img', { name: `${brokenGame.title} cover artwork` });
    fireEvent.error(img);
    expect(screen.getByText(brokenGame.title)).toBeInTheDocument();
  });

  it('renders CartPage with milestone bar, paid items, and claimed free gifts', () => {
    useCartController.getState().addItem(sampleProduct16000);
    const tier2Game = freeGamesData.games.find((g) => g.tier === 2);
    useCartController.getState().selectFreeGame(tier2Game.id);

    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Your Shopping Cart/i })).toBeInTheDocument();
    expect(screen.getByText(sampleProduct16000.name)).toBeInTheDocument();
    expect(screen.getByText(tier2Game.title)).toBeInTheDocument();
    expect(screen.getByText('FREE GIFT')).toBeInTheDocument();
  });

  it('supports Tier 3 double picks, swapping inside FreeGameModal, and rendering auto-removal banner when subtotal drops', () => {
    const sampleProduct32000 = {
      ...sampleProduct16000,
      id: 'prod-32000',
      slug: 'monitor-32000',
      name: 'QHD Gaming Monitor',
      price: 32000,
    };

    useCartController.getState().addItem(sampleProduct3500);
    useCartController.getState().addItem(sampleProduct32000); // paidSubtotal = 35,500 (Tier 3)

    render(
      <MemoryRouter>
        <FreeGamesMilestoneBar />
        <FreeGameModal />
      </MemoryRouter>
    );

    act(() => {
      useCartController.getState().openFreeGameModal(null, 'all');
    });

    // Claim 2 AAA Tier 3 games
    const tier3Games = freeGamesData.games.filter((g) => g.tier === 3);
    const selectBtns = screen.getAllByRole('button', { name: /Select Free Game/i });
    fireEvent.click(selectBtns[selectBtns.length - 1]);
    fireEvent.click(screen.getAllByRole('button', { name: /Select Free Game/i }).slice(-1)[0]);

    expect(useCartController.getState().selectedFreeGames).toHaveLength(2);
    expect(screen.getByText(/Claimed Picks:/i)).toBeInTheDocument();

    // Swap one claimed pick via "Swap With a Pick" -> slot replacement
    const swapBtns = screen.getAllByRole('button', { name: /Swap With a Pick/i });
    fireEvent.click(swapBtns[0]);
    const replaceBtn = screen.getAllByRole('button', { name: /^Replace /i })[0];
    fireEvent.click(replaceBtn);
    expect(useCartController.getState().selectedFreeGames).toHaveLength(2);

    // Drop subtotal from 35,500 down to 3,500 by removing the monitor -> auto-removes both Tier 3 games with banner
    act(() => {
      const monitorKey = useCartController
        .getState()
        .items.find((i) => i.productId === sampleProduct32000.id).key;
      useCartController.getState().removeItem(monitorKey);
    });

    expect(useCartController.getState().selectedFreeGames).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent(/NPR 5,000/i);
    expect(tier3Games.length).toBeGreaterThanOrEqual(2);
  });

  it('shows Test Unlocked Hollow Knight in FreeGameModal and lets user claim & view demo key at NPR 0', () => {
    act(() => {
      useCartController.getState().toggleTestUnlockGame('game-hollow-knight');
      useCartController.getState().openFreeGameModal(null, 'all');
    });

    render(
      <MemoryRouter>
        <FreeGameModal />
      </MemoryRouter>
    );

    expect(screen.getByText('Test Unlocked')).toBeInTheDocument();
    const selectBtn = screen.getByRole('button', { name: /Select Free Game/i });
    fireEvent.click(selectBtn);

    expect(useCartController.getState().selectedFreeGames.map((g) => g.id)).toEqual([
      'game-hollow-knight',
    ]);
    expect(screen.getByText(/Demo Key: GD-HOLL-TEST-FREE/i)).toBeInTheDocument();
  });

  it('renders animated 3D gift boxes, split orbital ring, and % coupon ticket on FreeGamesPromoBanner and opens modals from banner buttons & tier cards', () => {
    const { container } = render(
      <MemoryRouter>
        <FreeGamesPromoBanner variant="home" />
        <FreeGameModal />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Spend & Unlock Free Digital Games/i })
    ).toBeInTheDocument();
    expect(container.querySelector('.dt-gift-box-back')).toBeInTheDocument();
    expect(container.querySelector('.dt-gift-box-front')).toBeInTheDocument();
    expect(container.querySelectorAll('.dt-gift-orbit-tilt')).toHaveLength(2);
    expect(container.querySelector('.dt-gift-orbit-comet-back')).toBeInTheDocument();
    expect(container.querySelector('.dt-gift-orbit-comet-front')).toBeInTheDocument();
    expect(container.querySelector('.dt-gift-percent-float')).toBeInTheDocument();
    expect(container.querySelector('.dt-gift-percent-sheen')).toBeInTheDocument();

    // Clicking Select Free Game works even before reaching NPR 5,000
    fireEvent.click(screen.getByRole('button', { name: /Select Free Game/i }));
    expect(
      screen.getByRole('heading', { name: /Choose Your Free Digital Games/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Close Free Games Selection Modal/i }));

    // Clicking Tier 2 card opens FreeGameModal filtered to Tier 2
    fireEvent.click(screen.getByRole('button', { name: /Tier 2/i }));
    expect(useCartController.getState().isFreeGameModalOpen).toBe(true);
    expect(useCartController.getState().freeGameModalFilterTier).toBe(2);
  });
});
