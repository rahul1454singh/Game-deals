/**
 * @file src/views/components/common/product-visual.view.jsx
 * @description Renders real product photos (auto-fitted without cropping so devices stay fully visible) or falls back to procedural SVG hardware artwork.
 * @layer View
 * @usedBy ProductCardView, ImageZoomGalleryView, CartItemView, SearchModalView, and ComparePage.
 */

import { useState } from 'react';
import { resolveMediaUrl } from '../../../services/api.service.js';

const THEME_PALETTES = {
  'violet-keyboard': { from: '#7C5CFF', to: '#22D3EE', glow: 'rgba(124,92,255,0.35)' },
  'cyan-keyboard': { from: '#22D3EE', to: '#6366F1', glow: 'rgba(34,211,238,0.32)' },
  'emerald-keyboard': { from: '#22C55E', to: '#22D3EE', glow: 'rgba(34,197,94,0.28)' },
  'amber-keyboard': { from: '#F59E0B', to: '#7C5CFF', glow: 'rgba(245,158,11,0.28)' },
  'violet-mouse': { from: '#7C5CFF', to: '#EC4899', glow: 'rgba(124,92,255,0.35)' },
  'cyan-mouse': { from: '#22D3EE', to: '#3B82F6', glow: 'rgba(34,211,238,0.32)' },
  'emerald-mouse': { from: '#10B981', to: '#22D3EE', glow: 'rgba(16,185,129,0.28)' },
  'amber-mouse': { from: '#F59E0B', to: '#EF4444', glow: 'rgba(245,158,11,0.28)' },
  'violet-audio': { from: '#8B5CF6', to: '#22D3EE', glow: 'rgba(139,92,246,0.34)' },
  'cyan-audio': { from: '#06B6D4', to: '#7C5CFF', glow: 'rgba(6,182,212,0.34)' },
  'emerald-audio': { from: '#22C55E', to: '#06B6D4', glow: 'rgba(34,197,94,0.3)' },
  'amber-audio': { from: '#F59E0B', to: '#EC4899', glow: 'rgba(245,158,11,0.28)' },
  'violet-monitor': { from: '#7C5CFF', to: '#38BDF8', glow: 'rgba(124,92,255,0.35)' },
  'cyan-monitor': { from: '#22D3EE', to: '#818CF8', glow: 'rgba(34,211,238,0.32)' },
  'emerald-monitor': { from: '#22C55E', to: '#3B82F6', glow: 'rgba(34,197,94,0.3)' },
  'violet-pad': { from: '#6D28D9', to: '#22D3EE', glow: 'rgba(109,40,217,0.32)' },
  'emerald-pad': { from: '#10B981', to: '#7C5CFF', glow: 'rgba(16,185,129,0.28)' },
  'cyan-pad': { from: '#0EA5E9', to: '#22D3EE', glow: 'rgba(14,165,233,0.3)' },
  'violet-controller': { from: '#7C5CFF', to: '#22D3EE', glow: 'rgba(124,92,255,0.35)' },
  'cyan-controller': { from: '#22D3EE', to: '#7C5CFF', glow: 'rgba(34,211,238,0.32)' },
  'amber-controller': { from: '#F59E0B', to: '#7C5CFF', glow: 'rgba(245,158,11,0.3)' },
  'cyan-power': { from: '#22D3EE', to: '#22C55E', glow: 'rgba(34,211,238,0.3)' },
  'violet-power': { from: '#7C5CFF', to: '#22D3EE', glow: 'rgba(124,92,255,0.32)' },
  'amber-power': { from: '#F59E0B', to: '#22D3EE', glow: 'rgba(245,158,11,0.28)' },
  'violet-cable': { from: '#7C5CFF', to: '#A855F7', glow: 'rgba(124,92,255,0.32)' },
  'cyan-cable': { from: '#22D3EE', to: '#0EA5E9', glow: 'rgba(34,211,238,0.32)' },
  'cyan-switch': { from: '#38BDF8', to: '#7C5CFF', glow: 'rgba(56,189,248,0.32)' },
  'amber-switch': { from: '#FACC15', to: '#F59E0B', glow: 'rgba(250,204,21,0.28)' },
  'violet-switch': { from: '#7C5CFF', to: '#22D3EE', glow: 'rgba(124,92,255,0.32)' },
  'violet-camera': { from: '#7C5CFF', to: '#38BDF8', glow: 'rgba(124,92,255,0.32)' },
  'cyan-accessory': { from: '#22D3EE', to: '#6366F1', glow: 'rgba(34,211,238,0.3)' },
  'violet-accessory': { from: '#7C5CFF', to: '#EC4899', glow: 'rgba(124,92,255,0.3)' },
  'amber-accessory': { from: '#F59E0B', to: '#22D3EE', glow: 'rgba(245,158,11,0.28)' },
};

const VIEW_LABELS = ['Studio Front', 'Top Profile', 'Detail Macro', 'Spec Blueprint'];

/**
 * Selects category-specific minimalist geometric SVG hardware silhouette.
 * @param {string} categorySlug - Product category slug.
 * @param {string} gradId - Unique SVG gradient element ID.
 * @param {number} viewIndex - Gallery angle index (0..3).
 * @returns {JSX.Element} SVG illustration nodes.
 */
function renderCategorySilhouette(categorySlug, gradId, viewIndex) {
  const rotation =
    viewIndex === 1
      ? 'rotate(-8 160 110)'
      : viewIndex === 2
        ? 'scale(1.14) translate(-20 -14)'
        : '';

  if (categorySlug === 'keyboard' || categorySlug === 'studio-controller') {
    return (
      <g transform={rotation}>
        <rect
          x="44"
          y="64"
          width="232"
          height="92"
          rx="12"
          fill="#12151C"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
        />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3, 4, 5, 6, 7].map((col) => {
            const isAccent = (row === 0 && col === 0) || (row === 2 && col >= 2 && col <= 5);
            return (
              <rect
                key={`${row}-${col}`}
                x={58 + col * 25.8}
                y={78 + row * 23}
                width="20"
                height="16"
                rx="3.5"
                fill={isAccent ? `url(#${gradId})` : '#1F2533'}
                opacity={isAccent ? 0.95 : 0.9}
              />
            );
          })
        )}
      </g>
    );
  }

  if (categorySlug === 'mouse') {
    return (
      <g transform={rotation}>
        <rect
          x="116"
          y="34"
          width="88"
          height="152"
          rx="44"
          fill="#12151C"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
        />
        <line x1="160" y1="36" x2="160" y2="96" stroke="#2D3548" strokeWidth="2" />
        <line x1="118" y1="96" x2="202" y2="96" stroke="#2D3548" strokeWidth="2" />
        <rect x="154" y="54" width="12" height="26" rx="6" fill={`url(#${gradId})`} />
        <path
          d="M136 146 Q160 156 184 146"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  }

  if (categorySlug === 'headphones' || categorySlug === 'earbuds' || categorySlug === 'earphones') {
    return (
      <g transform={rotation}>
        <path
          d="M88 122 C88 64, 232 64, 232 122"
          stroke={`url(#${gradId})`}
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        <rect
          x="72"
          y="108"
          width="32"
          height="58"
          rx="14"
          fill="#12151C"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
        />
        <rect
          x="216"
          y="108"
          width="32"
          height="58"
          rx="14"
          fill="#12151C"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
        />
        <circle cx="88" cy="137" r="7" fill={`url(#${gradId})`} />
        <circle cx="232" cy="137" r="7" fill={`url(#${gradId})`} />
      </g>
    );
  }

  if (
    categorySlug === 'monitor' ||
    categorySlug === 'monitor-mount' ||
    categorySlug === 'projector'
  ) {
    return (
      <g transform={rotation}>
        <rect
          x="52"
          y="42"
          width="216"
          height="122"
          rx="10"
          fill="#12151C"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
        />
        <rect x="62" y="52" width="196" height="96" rx="6" fill="#0B0D12" />
        <path
          d="M76 126 L124 88 L166 112 L212 72 L244 96"
          stroke={`url(#${gradId})`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <rect x="148" y="164" width="24" height="18" fill="#262B38" />
        <rect x="116" y="180" width="88" height="8" rx="4" fill={`url(#${gradId})`} />
      </g>
    );
  }

  if (categorySlug === 'controller' || categorySlug === 'racing-wheel') {
    return (
      <g transform={rotation}>
        <path
          d="M90 78 C72 78, 56 120, 68 152 C74 168, 96 168, 108 144 L126 132 H194 L212 144 C224 168, 246 168, 252 152 C264 120, 248 78, 230 78 Z"
          fill="#12151C"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
        />
        <circle
          cx="110"
          cy="108"
          r="14"
          fill="#1E2432"
          stroke={`url(#${gradId})`}
          strokeWidth="2"
        />
        <circle
          cx="210"
          cy="108"
          r="14"
          fill="#1E2432"
          stroke={`url(#${gradId})`}
          strokeWidth="2"
        />
        <circle cx="160" cy="104" r="6" fill={`url(#${gradId})`} />
      </g>
    );
  }

  return (
    <g transform={rotation}>
      <polygon
        points="160,36 226,73 226,147 160,184 94,147 94,73"
        fill="#12151C"
        stroke={`url(#${gradId})`}
        strokeWidth="2.5"
      />
      <rect
        x="128"
        y="84"
        width="64"
        height="52"
        rx="10"
        fill="#1A1E28"
        stroke={`url(#${gradId})`}
        strokeWidth="2"
      />
      <circle cx="160" cy="110" r="12" fill={`url(#${gradId})`} />
    </g>
  );
}

/**
 * @description Renders a real product photo (contained cleanly inside uniform card dimensions so the full device is always visible) or falls back to generated SVG artwork.
 * @param {object} props - Visual component props.
 * @param {string} [props.visualTheme='violet-keyboard'] - Palette key from product data.
 * @param {string} [props.categorySlug='keyboard'] - Category slug for silhouette shape.
 * @param {string} [props.brand='GAME DEALS'] - Brand watermark label.
 * @param {string} [props.sku] - Optional SKU shown in blueprint angle.
 * @param {number} [props.viewIndex=0] - Gallery view variation index (0..3).
 * @param {boolean} [props.showLabels=true] - Renders brand and view captions (disable for clean card thumbnails).
 * @param {string} [props.image=''] - Optional real product image URL/path.
 * @param {string} [props.alt=''] - Accessible image alt text.
 * @param {'contain'|'cover'} [props.imageFit='contain'] - Fit mode ('contain' keeps the entire hardware device visible at any aspect ratio).
 * @param {string} [props.className] - Container size/aspect classes.
 * @returns {JSX.Element} Product photo or fallback SVG hardware illustration.
 */
export function ProductVisual({
  visualTheme = 'violet-keyboard',
  categorySlug = 'keyboard',
  brand = 'GAME DEALS',
  sku = '',
  viewIndex = 0,
  showLabels = true,
  image = '',
  alt = '',
  imageFit = 'contain',
  className = '',
}) {
  const [failedSrc, setFailedSrc] = useState('');
  const palette = THEME_PALETTES[visualTheme] || THEME_PALETTES['violet-keyboard'];
  const gradId = `pv-grad-${visualTheme}-${categorySlug}-${viewIndex}`.replace(/[^a-z0-9-]/gi, '');
  const trimmedImage = resolveMediaUrl(image);
  const showRealImage = Boolean(trimmedImage) && failedSrc !== trimmedImage;

  if (showRealImage) {
    return (
      <div className={`relative overflow-hidden bg-white select-none ${className}`}>
        {imageFit === 'cover' ? (
          <img
            src={trimmedImage}
            alt={alt || `${brand} ${categorySlug}`}
            width={400}
            height={275}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(trimmedImage)}
            className="h-full w-full bg-white object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-white p-2">
            <img
              src={trimmedImage}
              alt={alt || `${brand} ${categorySlug}`}
              width={400}
              height={275}
              loading="lazy"
              decoding="async"
              onError={() => setFailedSrc(trimmedImage)}
              className="max-h-full max-w-full bg-white object-contain transition-transform duration-300 group-hover:scale-[1.04]"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0E1118] select-none ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 50% 42%, ${palette.glow}, transparent 68%)`,
      }}
    >
      {/* Subtle architectural grid overlay for SVG fallback */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <svg
        viewBox="0 0 320 220"
        className="relative z-10 h-full w-full"
        role="img"
        aria-label={`${brand} ${categorySlug} ${VIEW_LABELS[viewIndex] || 'preview'}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.from} />
            <stop offset="100%" stopColor={palette.to} />
          </linearGradient>
        </defs>

        {renderCategorySilhouette(categorySlug, gradId, viewIndex)}

        {showLabels && (
          <>
            <text
              x="18"
              y="24"
              fill="#9AA3B2"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="1.5"
            >
              {brand.toUpperCase()}
            </text>
            {viewIndex === 3 && sku ? (
              <text
                x="18"
                y="204"
                fill="#22D3EE"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {sku}
              </text>
            ) : (
              <text
                x="302"
                y="204"
                textAnchor="end"
                fill="#9AA3B2"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {VIEW_LABELS[viewIndex] || 'STUDIO'}
              </text>
            )}
          </>
        )}
      </svg>
    </div>
  );
}
