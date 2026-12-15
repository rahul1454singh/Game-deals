/**
 * @file src/views/components/promo/free-games-gift-stage.view.jsx
 * @description Animated 3D-shaded cosmic gift boxes, split-depth orbital halo ring with traveling plasma comet, floating % coupon ticket, and sparkle stars for the Spend & Unlock banner.
 * @layer View
 * @usedBy FreeGamesPromoBannerView.
 */

import { useId } from 'react';

const NOTCHED_COUPON_PATH =
  'M -31 -27 H 31 A 10 10 0 0 1 41 -17 V -7 A 7 7 0 0 0 41 7 V 17 A 10 10 0 0 1 31 27 H -31 A 10 10 0 0 1 -41 17 V 7 A 7 7 0 0 0 -41 -7 V -17 A 10 10 0 0 1 -31 -27 Z';

/**
 * Renders a 3D isometric matte-obsidian gift box with overhanging lid, ambient occlusion shadow, and luminous satin ribbon + bow.
 * @param {{ uid: string, variant: 'back'|'front' }} props - Gift box gradient namespace and visual preset.
 * @returns {JSX.Element} SVG `<g>` group representing a 3D gift box centered around (0, 0).
 */
function GiftBox3D({ uid, variant }) {
  const isBack = variant === 'back';
  const bodyLeftGrad = `url(#${uid}-${variant}-body-left)`;
  const bodyRightGrad = `url(#${uid}-${variant}-body-right)`;
  const lidTopGrad = `url(#${uid}-${variant}-lid-top)`;
  const ribbonLitGrad = `url(#${uid}-${variant}-ribbon-lit)`;
  const ribbonShadeGrad = `url(#${uid}-${variant}-ribbon-shade)`;
  const bowGrad = `url(#${uid}-${variant}-bow)`;
  const bowGlow = isBack ? 'rgba(217, 70, 239, 0.55)' : 'rgba(168, 85, 247, 0.52)';

  return (
    <g>
      {/* Ground / ambient glow beneath box */}
      <ellipse cx="0" cy="48" rx="64" ry="18" fill={bowGlow} opacity={isBack ? 0.28 : 0.36} />

      {/* Main Box Body: Left Face (Lit) & Right Face (Shadow) */}
      <path
        d="M 0 -28 L -58 -50 L -58 24 Q -58 29 -53 31 L -4 49 Q 0 50 0 46 Z"
        fill={bodyLeftGrad}
      />
      <path d="M 0 -28 L 58 -50 L 58 24 Q 58 29 53 31 L 4 49 Q 0 50 0 46 Z" fill={bodyRightGrad} />

      {/* Subtle Bottom Purple Bounce Light & Center Edge Highlight */}
      <path
        d="M -56 24 L 0 45 L 56 24"
        fill="none"
        stroke="rgba(167, 139, 250, 0.22)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M 0 -24 L 0 46" fill="none" stroke="rgba(196, 181, 253, 0.16)" strokeWidth="1.2" />

      {/* Vertical Satin Ribbons on Body Faces */}
      <path d="M -22 -36.4 L -36 -41.6 L -36 37.5 L -22 42.6 Z" fill={ribbonLitGrad} />
      <path d="M 22 -36.4 L 36 -41.6 L 36 37.5 L 22 42.6 Z" fill={ribbonShadeGrad} />
      {/* Specular Center Ribbon Shine */}
      <path
        d="M -29 -39 L -29 40"
        fill="none"
        stroke="rgba(250, 245, 255, 0.34)"
        strokeWidth="2.2"
      />

      {/* Deep Ambient Occlusion Shadow Beneath Overhanging Lid */}
      <path d="M 0 -28 L -58 -50 L -58 -39 L 0 -17 Z" fill="#05040E" opacity="0.72" />
      <path d="M 0 -28 L 58 -50 L 58 -39 L 0 -17 Z" fill="#03020A" opacity="0.82" />

      {/* Overhanging Lid: Left Bevel, Right Bevel, Top Diamond */}
      <path
        d="M 0 -48 L -63 -71 L -63 -48 Q -63 -44 -59 -42 L -3 -22 Q 0 -21 0 -24 Z"
        fill={bodyLeftGrad}
      />
      <path
        d="M 0 -48 L 63 -71 L 63 -48 Q 63 -44 59 -42 L 3 -22 Q 0 -21 0 -24 Z"
        fill={bodyRightGrad}
      />
      <path d="M 0 -48 L -63 -71 L 0 -94 L 63 -71 Z" fill={lidTopGrad} strokeLinejoin="round" />

      {/* Lid Top Specular Rim Highlights */}
      <path
        d="M -61 -70.5 L 0 -48 L 61 -70.5"
        fill="none"
        stroke={isBack ? 'rgba(232, 121, 249, 0.35)' : 'rgba(196, 181, 253, 0.45)'}
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Lid Bevel Vertical Ribbons */}
      <path d="M -23.9 -56.7 L -39.1 -62.3 L -39.1 -36 L -23.9 -30.4 Z" fill={ribbonLitGrad} />
      <path d="M 23.9 -56.7 L 39.1 -62.3 L 39.1 -36 L 23.9 -30.4 Z" fill={ribbonShadeGrad} />

      {/* Crossed Ribbons Across Lid Top */}
      <path d="M -23.9 -56.7 L 39.1 -79.7 L 23.9 -85.3 L -39.1 -62.3 Z" fill={ribbonLitGrad} />
      <path d="M 23.9 -56.7 L -39.1 -79.7 L -23.9 -85.3 L 39.1 -62.3 Z" fill={ribbonShadeGrad} />

      {/* Soft Shadow Under Bow on Lid */}
      <ellipse cx="0" cy="-69" rx="28" ry="9" fill="#060412" opacity="0.58" />

      {/* Sculpted 3D Satin Bow + Breathing Aura */}
      <g className="dt-gift-bow-pulse">
        <ellipse
          cx="0"
          cy="-84"
          rx="42"
          ry="24"
          fill={bowGlow}
          filter={`url(#${uid}-soft-blur)`}
          opacity={isBack ? 0.65 : 0.55}
        />
      </g>

      {/* Bow Flowing Ribbon Tails */}
      <path
        d="M -6 -73 C -15 -66, -23 -55, -27 -47 L -16 -46 C -11 -54, -6 -62, -2 -70 Z"
        fill={ribbonLitGrad}
      />
      <path
        d="M 6 -73 C 15 -66, 22 -56, 27 -48 L 16 -47 C 11 -55, 6 -63, 2 -70 Z"
        fill={ribbonShadeGrad}
      />

      {/* Bow Back Inner Folds */}
      <path
        d="M -4 -75 C -22 -93, -44 -94, -44 -79 C -44 -69, -22 -69, -5 -73 Z"
        fill={ribbonShadeGrad}
      />
      <path d="M 4 -75 C 22 -93, 44 -94, 44 -79 C 44 -69, 22 -69, 5 -73 Z" fill={ribbonShadeGrad} />

      {/* Bow Plump Front Satin Loops */}
      <path d="M -5 -76 C -16 -96, -42 -102, -45 -85 C -47 -73, -24 -70, -6 -74 Z" fill={bowGrad} />
      <path d="M 5 -76 C 16 -96, 42 -102, 45 -85 C 47 -73, 24 -70, 6 -74 Z" fill={bowGrad} />

      {/* Bow Loop Specular Satin Highlights */}
      <path
        d="M -14 -87 C -24 -94, -37 -92, -39 -84"
        fill="none"
        stroke="rgba(253, 244, 255, 0.72)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M 14 -87 C 24 -94, 37 -92, 39 -84"
        fill="none"
        stroke="rgba(253, 244, 255, 0.65)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Bow Center Satin Knot */}
      <rect
        x="-10"
        y="-83"
        width="20"
        height="16"
        rx="7.5"
        fill={bowGrad}
        stroke="rgba(250, 245, 255, 0.45)"
        strokeWidth="1"
      />
    </g>
  );
}

/**
 * Renders the multi-layered animated 3D gift boxes, split-depth orbital halo ring, floating % coupon ticket, and twinkle sparkles.
 * Responds to pointer parallax via `--fg-px` and `--fg-py` CSS variables set on the parent container.
 * @returns {JSX.Element} Decorative animated 3D SVG stage.
 */
export function FreeGamesGiftStage() {
  const rawId = useId();
  const uid = `fg${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none relative h-full w-full overflow-visible"
    >
      <svg
        viewBox="0 0 480 300"
        className="h-full w-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Soft Filters */}
          <filter id={`${uid}-soft-blur`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <filter id={`${uid}-ring-glow`} x="-35%" y="-60%" width="170%" height="220%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <filter id={`${uid}-ticket-shadow`} x="-35%" y="-35%" width="170%" height="170%">
            <feDropShadow
              dx="0"
              dy="10"
              stdDeviation="10"
              floodColor="#6D4AFF"
              floodOpacity="0.55"
            />
          </filter>

          {/* Back Box 3D Gradients */}
          <linearGradient id={`${uid}-back-body-left`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E1B3D" />
            <stop offset="100%" stopColor="#0E0D20" />
          </linearGradient>
          <linearGradient id={`${uid}-back-body-right`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#121028" />
            <stop offset="100%" stopColor="#070614" />
          </linearGradient>
          <linearGradient id={`${uid}-back-lid-top`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2B2559" />
            <stop offset="100%" stopColor="#171436" />
          </linearGradient>
          <linearGradient id={`${uid}-back-ribbon-lit`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E879F9" />
            <stop offset="55%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id={`${uid}-back-ribbon-shade`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="55%" stopColor="#7E22CE" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <radialGradient id={`${uid}-back-bow`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#FAE8FF" />
            <stop offset="35%" stopColor="#E879F9" />
            <stop offset="75%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6B21A8" />
          </radialGradient>

          {/* Front Box 3D Gradients */}
          <linearGradient id={`${uid}-front-body-left`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#23204A" />
            <stop offset="100%" stopColor="#111026" />
          </linearGradient>
          <linearGradient id={`${uid}-front-body-right`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14122E" />
            <stop offset="100%" stopColor="#080716" />
          </linearGradient>
          <linearGradient id={`${uid}-front-lid-top`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#312B66" />
            <stop offset="100%" stopColor="#1B183E" />
          </linearGradient>
          <linearGradient id={`${uid}-front-ribbon-lit`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id={`${uid}-front-ribbon-shade`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="50%" stopColor="#6D28D9" />
            <stop offset="100%" stopColor="#3B0764" />
          </linearGradient>
          <radialGradient id={`${uid}-front-bow`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="38%" stopColor="#C084FC" />
            <stop offset="76%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#4C1D95" />
          </radialGradient>

          {/* Orbital Ring & Traveling Comet Gradients */}
          <linearGradient id={`${uid}-ring-back`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C5CFF" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#6366F1" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`${uid}-ring-front`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C5CFF" />
            <stop offset="35%" stopColor="#C084FC" />
            <stop offset="58%" stopColor="#F5D0FE" />
            <stop offset="82%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id={`${uid}-comet`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="65%" stopColor="#E0E7FF" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>

          {/* % Coupon Ticket Gradients & Clip */}
          <linearGradient id={`${uid}-ticket-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.96" />
            <stop offset="52%" stopColor="#7C5CFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#9333EA" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`${uid}-ticket-sheen`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-ticket-clip`}>
            <path d={NOTCHED_COUPON_PATH} />
          </clipPath>

          {/* Star & Prism Ray Gradients */}
          <linearGradient id={`${uid}-star`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id={`${uid}-ray`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#6366F1" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 0: Diagonal Prism Light Rays & Cosmic Aura */}
        <g className="dt-gift-ray-pulse">
          <polygon points="335,-35 415,-35 280,245 220,245" fill={`url(#${uid}-ray)`} />
          <polygon
            points="415,-25 495,-25 365,260 310,260"
            fill={`url(#${uid}-ray)`}
            opacity="0.7"
          />
        </g>
        <ellipse
          cx="315"
          cy="155"
          rx="160"
          ry="115"
          fill="#6D28D9"
          opacity="0.28"
          filter={`url(#${uid}-soft-blur)`}
        />

        {/* Layer 1: Orbital Halo Ring BACK ARC (Occluded Behind Both Gift Boxes) */}
        <g
          style={{
            transform:
              'translate3d(calc(var(--fg-px, 0px) * 0.45), calc(var(--fg-py, 0px) * 0.45), 0)',
          }}
        >
          <g transform="translate(292, 198)">
            <g className="dt-gift-orbit-tilt">
              <path
                d="M -166 0 A 166 47 0 0 1 166 0"
                pathLength="100"
                stroke="#7C5CFF"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.24"
                filter={`url(#${uid}-ring-glow)`}
              />
              <path
                d="M -166 0 A 166 47 0 0 1 166 0"
                pathLength="100"
                stroke={`url(#${uid}-ring-back)`}
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Traveling Plasma Comet (Back Pass) */}
              <path
                d="M -166 0 A 166 47 0 0 1 166 0"
                pathLength="100"
                stroke={`url(#${uid}-comet)`}
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.7"
                className="dt-gift-orbit-comet-back"
              />
              <path
                d="M -166 0 A 166 47 0 0 1 166 0"
                pathLength="100"
                stroke="#FFFFFF"
                strokeWidth="6.5"
                strokeLinecap="round"
                opacity="0.82"
                className="dt-gift-orbit-spark-back"
              />
            </g>
          </g>
        </g>

        {/* Layer 2: Back (Larger) 3D Gift Box */}
        <g
          style={{
            transform:
              'translate3d(calc(var(--fg-px, 0px) * 0.28), calc(var(--fg-py, 0px) * 0.28), 0)',
          }}
        >
          <g transform="translate(344, 134) scale(1.12)">
            <g className="dt-gift-box-back">
              <GiftBox3D uid={uid} variant="back" />
            </g>
          </g>
        </g>

        {/* Layer 3: Front (Foreground) 3D Gift Box */}
        <g
          style={{
            transform:
              'translate3d(calc(var(--fg-px, 0px) * 0.65), calc(var(--fg-py, 0px) * 0.65), 0)',
          }}
        >
          <g transform="translate(268, 200) scale(0.94)">
            <g className="dt-gift-box-front">
              <GiftBox3D uid={uid} variant="front" />
            </g>
          </g>
        </g>

        {/* Layer 4: Orbital Halo Ring FRONT ARC (Sweeping In Front of the Front Gift Box) */}
        <g
          style={{
            transform:
              'translate3d(calc(var(--fg-px, 0px) * 0.45), calc(var(--fg-py, 0px) * 0.45), 0)',
          }}
        >
          <g transform="translate(292, 198)">
            <g className="dt-gift-orbit-tilt">
              {/* Wide Neon Bloom */}
              <path
                d="M 166 0 A 166 47 0 0 1 -166 0"
                pathLength="100"
                stroke="#A855F7"
                strokeWidth="16"
                strokeLinecap="round"
                opacity="0.52"
                filter={`url(#${uid}-ring-glow)`}
              />
              {/* Main Glowing Ribbon Ring */}
              <path
                d="M 166 0 A 166 47 0 0 1 -166 0"
                pathLength="100"
                stroke={`url(#${uid}-ring-front)`}
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              {/* Bright Inner Plasma Core */}
              <path
                d="M 166 0 A 166 47 0 0 1 -166 0"
                pathLength="100"
                stroke="#FAF5FF"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.78"
              />
              {/* Traveling Plasma Comet (Front Pass) */}
              <path
                d="M 166 0 A 166 47 0 0 1 -166 0"
                pathLength="100"
                stroke={`url(#${uid}-comet)`}
                strokeWidth="6.5"
                strokeLinecap="round"
                className="dt-gift-orbit-comet-front"
              />
              <path
                d="M 166 0 A 166 47 0 0 1 -166 0"
                pathLength="100"
                stroke="#FFFFFF"
                strokeWidth="8.5"
                strokeLinecap="round"
                className="dt-gift-orbit-spark-front"
              />
            </g>
          </g>
        </g>

        {/* Layer 5: Floating Notched % Coupon Box + Holographic Sheen */}
        <g
          style={{
            transform: 'translate3d(calc(var(--fg-px, 0px) * 1), calc(var(--fg-py, 0px) * 1), 0)',
          }}
        >
          <g transform="translate(136, 188)">
            <g className="dt-gift-percent-float" filter={`url(#${uid}-ticket-shadow)`}>
              {/* Outer Glass Coupon Body */}
              <path
                d={NOTCHED_COUPON_PATH}
                fill={`url(#${uid}-ticket-bg)`}
                stroke="rgba(221, 214, 254, 0.72)"
                strokeWidth="1.6"
              />
              {/* Subtle Perforated Inner Stub Accents */}
              <line
                x1="-25"
                y1="-19"
                x2="-25"
                y2="19"
                stroke="rgba(255, 255, 255, 0.22)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <line
                x1="25"
                y1="-19"
                x2="25"
                y2="19"
                stroke="rgba(255, 255, 255, 0.22)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {/* Clipped Holographic Light Sweep */}
              <g clipPath={`url(#${uid}-ticket-clip)`}>
                <g className="dt-gift-percent-sheen">
                  <polygon
                    points="-24,-34 10,-34 -10,34 -44,34"
                    fill={`url(#${uid}-ticket-sheen)`}
                  />
                </g>
              </g>
              {/* Razor-Sharp Geometric % Symbol */}
              <g stroke="#FFFFFF" strokeWidth="4.4" strokeLinecap="round" fill="none">
                <circle cx="-10" cy="-8" r="5.2" />
                <circle cx="10" cy="8" r="5.2" />
                <line x1="10" y1="-12" x2="-10" y2="12" />
              </g>
            </g>
          </g>
        </g>

        {/* Layer 6: Twinkling 4-Point Sparkle Stars */}
        <g transform="translate(76, 208)">
          <g className="dt-gift-star-twinkle">
            <path
              d="M 0 -13 Q 2 -2 13 0 Q 2 2 0 13 Q -2 2 -13 0 Q -2 -2 0 -13 Z"
              fill={`url(#${uid}-star)`}
            />
          </g>
        </g>
        <g transform="translate(206, 98) scale(0.65)">
          <g className="dt-gift-star-twinkle" style={{ animationDelay: '-1.3s' }}>
            <path d="M 0 -12 Q 2 -2 12 0 Q 2 2 0 12 Q -2 2 -12 0 Q -2 -2 0 -12 Z" fill="#A5B4FC" />
          </g>
        </g>
        <g transform="translate(428, 92) scale(0.55)">
          <g className="dt-gift-star-twinkle" style={{ animationDelay: '-2.2s' }}>
            <path d="M 0 -12 Q 2 -2 12 0 Q 2 2 0 12 Q -2 2 -12 0 Q -2 -2 0 -12 Z" fill="#F0ABFC" />
          </g>
        </g>
      </svg>
    </div>
  );
}
