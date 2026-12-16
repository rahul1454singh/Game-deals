/**
 * @file src/views/components/promo/spin-board-modal.view.jsx
 * @description Interactive 8-slice Spin-the-Board prize wheel modal with 3-spin Free Trial + 1-hour timer, locked Paid Coupons, and NPR 0 prize claiming.
 * @layer View
 * @usedBy MainLayout.
 */

import {
  Check,
  Clock,
  Gamepad2,
  Gift,
  Lock,
  ShoppingBag,
  Sparkles,
  Ticket,
  Trophy,
  X,
} from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../../constants/route-paths.constant.js';
import { useCartController } from '../../../controllers/cart.controller.js';
import {
  SPIN_WHEEL_DURATION_MS,
  useSpinGameController,
  useSpinGameStatus,
} from '../../../controllers/spin-game.controller.js';
import { useDialogA11y } from '../../../controllers/use-dialog-a11y.controller.js';
import { Badge } from '../common/badge.view.jsx';
import { Button } from '../common/button.view.jsx';

/**
 * Converts polar coordinates (0deg = 12 o'clock, clockwise) to SVG Cartesian coordinates.
 * @param {number} cx - Center X.
 * @param {number} cy - Center Y.
 * @param {number} r - Radius.
 * @param {number} angleDeg - Angle in degrees clockwise from top.
 * @returns {{ x: number, y: number }} Point coordinates.
 */
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

/**
 * Builds an SVG wedge path string from startAngle to endAngle clockwise.
 * @param {number} cx - Center X.
 * @param {number} cy - Center Y.
 * @param {number} r - Outer radius.
 * @param {number} startAngle - Start angle in degrees.
 * @param {number} endAngle - End angle in degrees.
 * @returns {string} SVG `<path>` `d` attribute.
 */
function describeWedge(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

/**
 * Renders the interactive Spin-the-Board game modal where shoppers spend trial or post-checkout spins to win free gear.
 * @returns {JSX.Element} Always-mounted Spin-the-Board dialog.
 */
export function SpinBoardModal() {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);

  const isOpen = useSpinGameController((s) => s.isSpinBoardOpen);
  const isSpinning = useSpinGameController((s) => s.isSpinning);
  const wheelRotationDeg = useSpinGameController((s) => s.wheelRotationDeg);
  const closeSpinBoard = useSpinGameController((s) => s.closeSpinBoard);
  const spinWheel = useSpinGameController((s) => s.spinWheel);
  const claimTrialSpinCoupon = useSpinGameController((s) => s.claimTrialSpinCoupon);
  const claimWonPrizeToCart = useSpinGameController((s) => s.claimWonPrizeToCart);
  const closeFreeGameModal = useCartController((s) => s.closeFreeGameModal);

  const {
    trialCoupon,
    paidTiers,
    wheelSegments,
    trialStatus,
    cooldownFormatted,
    spins,
    wonPrizes,
    unlockedPaidCoupons,
    lastSpinResult,
  } = useSpinGameStatus();

  useDialogA11y({
    isOpen,
    overlayRef,
    panelRef,
    onClose: closeSpinBoard,
  });

  const sliceAngle = wheelSegments.length > 0 ? 360 / wheelSegments.length : 45;
  const unlockedTierSet = new Set(unlockedPaidCoupons.map((c) => Number(c.tier)));

  const handleCloseAllAndShop = () => {
    if (isSpinning) return;
    closeSpinBoard();
    closeFreeGameModal();
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-3 sm:p-5 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{
        visibility: isOpen ? 'visible' : 'hidden',
        transition: isOpen
          ? 'opacity 180ms var(--ease-out), visibility 0s linear 0s'
          : 'opacity 140ms var(--ease-in), visibility 0s linear 140ms',
      }}
      role="dialog"
      aria-modal={isOpen ? 'true' : undefined}
      aria-hidden={!isOpen}
      aria-label="Spin the Board Prize Wheel Game"
      onClick={closeSpinBoard}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`dt-card flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border-primary/50 bg-surface shadow-2xl ${
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        style={{
          transition: isOpen
            ? 'transform 180ms var(--ease-out), opacity 180ms var(--ease-out)'
            : 'transform 140ms var(--ease-in), opacity 140ms var(--ease-in)',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {isOpen && (
          <>
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-5 py-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="accent">
                    <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Playable Prize Wheel
                  </Badge>
                  <Badge tone={spins.totalSpins > 0 ? 'success' : 'warning'}>
                    {spins.totalSpins} Spin{spins.totalSpins === 1 ? '' : 's'} Ready
                  </Badge>
                  {trialStatus.cooldownActive && (
                    <Badge tone="warning">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Trial Reset: {cooldownFormatted}
                    </Badge>
                  )}
                </div>
                <h2 className="font-heading text-xl font-bold text-text sm:text-2xl">
                  Spin the Board &amp; Win Free Gaming Gear
                </h2>
              </div>

              <button
                type="button"
                onClick={closeSpinBoard}
                disabled={isSpinning}
                aria-label="Close Spin the Board modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-text-muted hover:bg-surface-2 hover:text-text disabled:opacity-40"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body: Left Wheel + Right Status / Coupons / Prizes */}
            <div className="dt-thin-scroll grid flex-1 gap-6 overflow-y-auto p-5 lg:grid-cols-12">
              {/* Left Column: Interactive Wheel */}
              <div className="flex flex-col items-center justify-center gap-4 lg:col-span-6">
                <div className="relative flex w-full max-w-[360px] items-center justify-center pt-3">
                  {/* Top Pointer Needle */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(34,211,238,0.65)]"
                  >
                    <svg width="32" height="30" viewBox="0 0 32 30">
                      <polygon
                        points="16,28 3,4 29,4"
                        fill="#22D3EE"
                        stroke="#0B0D12"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Rotating Wheel Container */}
                  <div
                    className="relative w-full aspect-square rounded-full border-4 border-primary/50 bg-[#0B0D12] p-1.5 shadow-[0_0_38px_rgba(124,92,255,0.28)]"
                    style={{
                      transform: `rotate(${wheelRotationDeg}deg)`,
                      transition: `transform ${SPIN_WHEEL_DURATION_MS}ms cubic-bezier(0.15, 0.85, 0.2, 1)`,
                    }}
                  >
                    <svg viewBox="0 0 360 360" className="h-full w-full">
                      <circle
                        cx="180"
                        cy="180"
                        r="172"
                        fill="#0B0D12"
                        stroke="#262B38"
                        strokeWidth="2"
                      />
                      {wheelSegments.map((seg, idx) => {
                        const startDeg = idx * sliceAngle;
                        const endDeg = startDeg + sliceAngle;
                        const midDeg = startDeg + sliceAngle / 2;
                        return (
                          <g key={seg.id}>
                            <path
                              d={describeWedge(180, 180, 166, startDeg, endDeg)}
                              fill={seg.color}
                              stroke="#0B0D12"
                              strokeWidth="2.5"
                            />
                            <text
                              x="180"
                              y="64"
                              fill="#FFFFFF"
                              fontSize="11.5"
                              fontWeight="700"
                              fontFamily="Space Grotesk, system-ui, sans-serif"
                              textAnchor="middle"
                              transform={`rotate(${midDeg} 180 180)`}
                            >
                              {seg.label}
                            </text>
                            {seg.type === 'item' && (
                              <text
                                x="180"
                                y="80"
                                fill="rgba(255,255,255,0.85)"
                                fontSize="9"
                                fontWeight="600"
                                fontFamily="JetBrains Mono, monospace"
                                textAnchor="middle"
                                transform={`rotate(${midDeg} 180 180)`}
                              >
                                FREE PRIZE
                              </text>
                            )}
                          </g>
                        );
                      })}
                      {/* Center Hub */}
                      <circle
                        cx="180"
                        cy="180"
                        r="34"
                        fill="#12151C"
                        stroke="#22D3EE"
                        strokeWidth="3.5"
                      />
                      <text
                        x="180"
                        y="184"
                        textAnchor="middle"
                        fill="#F2F4F8"
                        fontSize="11"
                        fontWeight="800"
                        fontFamily="Space Grotesk, system-ui, sans-serif"
                        letterSpacing="1"
                      >
                        SPIN
                      </text>
                    </svg>
                  </div>
                </div>

                {/* Spin Action Button */}
                <div className="w-full max-w-[340px] space-y-2 text-center">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={isSpinning || spins.totalSpins <= 0}
                    isLoading={isSpinning}
                    onClick={() => spinWheel()}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {isSpinning
                      ? 'Spinning...'
                      : spins.totalSpins > 0
                        ? `SPIN NOW (${spins.totalSpins} Left)`
                        : 'No Spins Available'}
                  </Button>
                  <p className="font-mono text-[11px] text-text-muted">
                    Trial Spins: <strong className="text-text">{spins.trialSpins}</strong> · Order
                    Bonus Spins: <strong className="text-text">{spins.paidSpins}</strong>
                  </p>
                  <p className="text-[11px] text-text-muted">
                    How to obtain: Free <strong className="font-mono text-text">SPIN3FREE</strong>{' '}
                    (3 spins / 1 hr) or gear orders NPR 2,500+.
                  </p>
                </div>
              </div>

              {/* Right Column: Result Banner, Out-of-Spins Notice, Coupons & Won Prizes */}
              <div className="space-y-4 lg:col-span-6">
                {/* Latest Spin Outcome Banner */}
                {lastSpinResult && !isSpinning && (
                  <div
                    role="status"
                    className={`rounded-card border p-4 ${
                      lastSpinResult.wonPrize
                        ? 'border-success/60 bg-success/10'
                        : 'border-warning/50 bg-warning/10'
                    }`}
                  >
                    {lastSpinResult.wonPrize ? (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-success-text">
                            <Trophy className="h-4 w-4" aria-hidden="true" />
                            Prize Won!
                          </span>
                          <span className="font-mono text-xs font-bold text-text">
                            {lastSpinResult.wonPrize.claimCode}
                          </span>
                        </div>
                        <p className="font-heading text-lg font-bold text-text">
                          {lastSpinResult.wonPrize.title}
                        </p>
                        <p className="text-xs text-text-muted">
                          Won <strong className="font-mono text-success-text">FREE</strong> via Spin
                          &amp; Win — no price added to your order!
                        </p>
                        {!lastSpinResult.wonPrize.claimedToCart && (
                          <Button
                            variant="signal"
                            size="sm"
                            onClick={() => claimWonPrizeToCart(lastSpinResult.wonPrize.id)}
                          >
                            <Gift className="h-4 w-4" aria-hidden="true" />
                            Add Free Prize to Cart (FREE)
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="font-heading text-base font-bold text-warning-text">
                          {lastSpinResult.segment?.label || 'Try Again'}
                        </p>
                        <p className="text-xs text-text-muted">
                          {spins.totalSpins > 0
                            ? `You have ${spins.totalSpins} spin${spins.totalSpins > 1 ? 's' : ''} remaining — give it another spin!`
                            : 'Your spins are over! Buy more gear items to earn more spins and win free prizes.'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Spins Over Notice + Buy More Gear CTA */}
                {spins.totalSpins === 0 && !isSpinning && (
                  <div className="rounded-card border border-warning/50 bg-warning/10 p-4 space-y-3">
                    <div className="space-y-1">
                      <p className="font-heading text-sm font-bold text-text">
                        {trialStatus.cooldownActive
                          ? `Spins Over · Trial Cooldown (${cooldownFormatted})`
                          : 'Your Spins Are Over — Unlock More!'}
                      </p>
                      <p className="text-xs leading-relaxed text-text-muted">
                        To play again without waiting, buy more gaming gear items and complete
                        checkout to unlock Paid Order Spins and win items like{' '}
                        <strong className="text-text">
                          Coiled Cables, Desk Mats, Switches, Mice, Earbuds, or Mechanical Keyboards
                        </strong>
                        !
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {trialStatus.canClaimTrial && (
                        <Button variant="signal" size="sm" onClick={claimTrialSpinCoupon}>
                          <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                          Grab Free Trial Coupon (3 Spins)
                        </Button>
                      )}
                      <Link to={ROUTE_PATHS.PRODUCTS} onClick={handleCloseAllAndShop}>
                        <Button variant="primary" size="sm">
                          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                          Buy Gear to Earn Spins
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}

                {/* Coupons & Spin Tiers Status */}
                <div className="space-y-2.5 rounded-card border border-border bg-surface-2/50 p-4">
                  <p className="font-heading text-xs font-bold uppercase tracking-wider text-text">
                    Spin Coupons &amp; Cooldown Rules
                  </p>

                  {/* Trial Coupon Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-signal/35 bg-surface px-3 py-2 text-xs">
                    <div>
                      <p className="font-mono font-bold text-signal-text">
                        {trialCoupon.code || 'SPIN3FREE'} · Free Test Coupon
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {trialStatus.cooldownActive
                          ? `Used 3/3 spins · Available again in ${cooldownFormatted}`
                          : trialStatus.spinsRemaining > 0
                            ? `${trialStatus.spinsRemaining}/3 trial spins active`
                            : '3 free spins · 1-hour timer starts after 3 spins'}
                      </p>
                    </div>
                    {trialStatus.canClaimTrial ? (
                      <Button variant="signal" size="sm" onClick={claimTrialSpinCoupon}>
                        Grab Coupon
                      </Button>
                    ) : trialStatus.cooldownActive ? (
                      <Badge tone="warning">{cooldownFormatted}</Badge>
                    ) : (
                      <Badge tone="success">Active</Badge>
                    )}
                  </div>

                  {/* Paid Tier Coupons (Locked until Checkout) */}
                  <div className="grid gap-1.5 sm:grid-cols-3">
                    {paidTiers.map((tier) => {
                      const isUnlocked = unlockedTierSet.has(Number(tier.tier));
                      return (
                        <div
                          key={tier.tier}
                          className={`rounded-control border p-2.5 text-[11px] ${
                            isUnlocked
                              ? 'border-success/50 bg-success/10'
                              : 'border-border bg-surface opacity-85'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 font-mono font-bold">
                            <span className="text-text">{tier.code}</span>
                            {isUnlocked ? (
                              <Check className="h-3.5 w-3.5 text-success-text" aria-hidden="true" />
                            ) : (
                              <Lock className="h-3 w-3 text-text-muted" aria-hidden="true" />
                            )}
                          </div>
                          <p className="mt-1 font-semibold text-text">
                            {tier.spins} Spin{tier.spins > 1 ? 's' : ''}
                          </p>
                          <p className="text-text-muted">
                            Order NPR {Number(tier.minSpend).toLocaleString()}+
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Won Prizes List */}
                <div className="space-y-2 rounded-card border border-border bg-surface-2/50 p-4">
                  <p className="font-heading text-xs font-bold uppercase tracking-wider text-text">
                    Your Won Spin Prizes ({wonPrizes.length})
                  </p>
                  {wonPrizes.length === 0 ? (
                    <p className="text-xs text-text-muted">
                      No prizes won yet — spin the wheel to win cables, desk mats, switches, mice,
                      earbuds, or mechanical keyboards!
                    </p>
                  ) : (
                    <ul className="dt-thin-scroll max-h-40 space-y-2 overflow-y-auto pr-1">
                      {wonPrizes.map((prize) => (
                        <li
                          key={prize.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-success/35 bg-surface px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-text">{prize.title}</p>
                            <p className="font-mono text-[10px] text-text-muted">
                              {prize.claimCode} ·{' '}
                              {prize.source === 'paid' ? 'Order Spin Pass' : 'Free Trial Spin'} ·{' '}
                              <span className="font-bold text-success-text">FREE</span>
                            </p>
                          </div>
                          {prize.claimedToCart ? (
                            <Badge tone="success">In Cart ✓</Badge>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => claimWonPrizeToCart(prize.id)}
                            >
                              Add to Cart
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
