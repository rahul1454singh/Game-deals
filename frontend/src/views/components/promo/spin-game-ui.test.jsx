/**
 * @file src/views/components/promo/spin-game-ui.test.jsx
 * @description Integration UI tests for LineupIntroModal gate, Guided Tour, Free Trial Spin Coupon celebration + confetti, SpinBoardModal, and CheckoutConfirmation spin unlock.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useCartController } from '../../../controllers/cart.controller.js';
import { useSpinGameController } from '../../../controllers/spin-game.controller.js';
import { CheckoutConfirmation } from '../checkout/checkout-confirmation.view.jsx';
import { CouponCelebrationModal } from './coupon-celebration-modal.view.jsx';
import { FreeGameModal } from './free-game-modal.view.jsx';
import { FreeGamesPromoBanner } from './free-games-promo-banner.view.jsx';
import { FullScreenConfettiEffect } from './fullscreen-confetti-effect.view.jsx';
import { LineupIntroModal } from './lineup-intro-modal.view.jsx';
import { SpinBoardModal } from './spin-board-modal.view.jsx';

describe('Spin Game, Intro Gate, Guided Tour & Confetti UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useCartController.getState().clearCart();
    useCartController.getState().closeFreeGameModal();
    useSpinGameController.getState().resetSpinGameState();
  });

  it('opens LineupIntroModal on Preview Free Game Lineup, requires Understood checkbox, and launches Guided Tour in FreeGameModal', () => {
    render(
      <MemoryRouter>
        <FreeGamesPromoBanner variant="home" />
        <LineupIntroModal />
        <FreeGameModal />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Preview Free Game Lineup/i }));

    expect(
      screen.getByRole('heading', {
        name: /Spend & Unlock Free Digital Games \+ Spin Rewards/i,
      })
    ).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /^Next$/i });
    expect(nextBtn).toBeDisabled();

    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(nextBtn).toBeEnabled();

    fireEvent.click(nextBtn);

    // FreeGameModal opens with Spotlight Guided Tour 1 of 5 & background scroll locked
    expect(
      screen.getByRole('heading', { name: /Choose Your Free Digital Games/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Interactive Guided Tour/i })).toBeInTheDocument();
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    // Advance Guided Tour step -> 2 of 5
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    expect(screen.getByText('2 of 5')).toBeInTheDocument();

    // Closing modal restores background scrolling
    fireEvent.click(screen.getByRole('button', { name: /Close Free Games Selection Modal/i }));
    expect(document.body.style.overflow).toBe('');
  });

  it('triggers whole-screen confetti and Congratulations popup on Grab Free Coupon, then opens SpinBoardModal on Spin click', () => {
    render(
      <MemoryRouter>
        <FreeGamesPromoBanner variant="home" />
        <CouponCelebrationModal />
        <FullScreenConfettiEffect />
        <SpinBoardModal />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Grab Free 3 Spins/i }));

    expect(screen.getByTestId('fullscreen-confetti-effect')).toBeInTheDocument();
    expect(
      screen.getByText(/Congratulations! You Grabbed the Free Spin Coupon!/i)
    ).toBeInTheDocument();
    expect(screen.getByText('SPIN3FREE')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Spin$/i }));
    expect(
      screen.getByRole('heading', { name: /Spin the Board & Win Free Gaming Gear/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /SPIN NOW \(3 Left\)/i })).toBeInTheDocument();
    // Free spin slices display FREE PRIZE & obtain instructions rather than reflecting item NPR prices
    expect(screen.getAllByText('FREE PRIZE').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/NPR 1,899/i)).not.toBeInTheDocument();
  });

  it('auto-starts the step-by-step Spotlight Guided Tour when Select Free Game is clicked', () => {
    render(
      <MemoryRouter>
        <FreeGamesPromoBanner variant="home" />
        <FreeGameModal />
      </MemoryRouter>
    );

    expect(screen.queryByRole('button', { name: /Guided Tour/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Select Free Game/i }));

    expect(
      screen.getByRole('heading', { name: /Choose Your Free Digital Games/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Interactive Guided Tour/i })).toBeInTheDocument();
    expect(screen.getByText('1 of 5')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    expect(screen.getByText('2 of 5')).toBeInTheDocument();
  });

  it('displays post-order Spin Game unlock card on CheckoutConfirmation after REVIEW ORDER', () => {
    act(() => {
      useSpinGameController.getState().unlockPaidOrderSpins({
        orderNumber: 'GD-2026-4455',
        paidSubtotal: 7500,
      });
    });

    const mockOrder = {
      orderNumber: 'GD-2026-4455',
      deliveryZone: 'inside-valley',
      status: 'Confirmed',
      phone: '9841234567',
      email: 'rahul@example.com',
      address: {
        recipientName: 'Rahul Singh',
        street: 'Thapathali',
        city: 'Kathmandu',
        district: 'Kathmandu',
      },
      items: [],
      freeGames: [],
      pricing: { subtotal: 18500, discount: 0, deliveryFee: 100, total: 18600, advanceRequired: 0 },
    };

    render(
      <MemoryRouter>
        <CheckoutConfirmation order={mockOrder} onStartNewOrder={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText(/Post-Order Spin Game Unlocked!/i)).toBeInTheDocument();
    expect(screen.getByText('GD-SPIN-T2')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Play Spin-the-Board Game \(2 Spins\)/i })
    ).toBeInTheDocument();
  });
});
