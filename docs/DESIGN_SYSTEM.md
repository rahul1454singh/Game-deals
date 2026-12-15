# Design System — GAME DEALS ("Plasma + Ember")

All design and motion tokens are defined in `src/styles/design-tokens.css` (providing both hex values and `--rgb-*` channel triplets for Tailwind opacity modifiers), `src/styles/motion-tokens.css`, `src/styles/animations.css`, and mapped into Tailwind CSS utilities inside `tailwind.config.js`.

---

## Signature Color Theme ("Plasma + Ember")

### Dark Gaming Theme (Default — `html.dark`)
| Token | Hex / Value | Role |
|---|---|---|
| `--color-bg` | `#0B0D12` | Primary canvas backdrop + subtle 60x52px hex SVG grid (`opacity: 0.04`) |
| `--color-surface` | `#12151C` | Cards, sticky floating navbar, drawers, modals |
| `--color-surface-2` | `#1A1E28` | Hover fills, table headers, input backgrounds, pill tracks |
| `--color-border` | `#262B38` | 1px hairlines, subtle glass borders, divider traces |
| `--color-text` | `#F2F4F8` | Primary headings and body copy |
| `--color-text-muted` | `#9AA3B2` | Captions, metadata, helper labels, inactive tabs |
| `--color-primary` | `#7C5CFF` (`hover: #6A49F0`) | Plasma Violet brand buttons, active rings, key press glow |
| `--color-primary-text` | `#9B84FF` | Accessible Plasma Violet inline copy on dark surfaces |
| `--primary-glow` | `rgba(124, 92, 255, 0.35)` | Card hover glow (`0 12px 40px -12px var(--primary-glow)`) |
| `--color-accent` | `#FF7A45` (`hover: #F2652F`) | Ember — strictly deals, offer badges, hot highlights, cart-badge ping ring, key sparks |
| `--accent-glow` | `rgba(255, 122, 69, 0.35)` | Deal card hover glow (`0 12px 40px -12px var(--accent-glow)`) |
| `--color-signal` | `#22D3EE` | Signal Cyan — focus rings (`2px` offset `2px`), links, tech/info highlights |

### Light Theme (`:root`)
| Token | Hex / Value | Role |
|---|---|---|
| `--color-bg` | `#F7F8FB` | Primary daylight canvas |
| `--color-surface` | `#FFFFFF` | Cards, drawers, modals, inputs |
| `--color-surface-2` | `#EEF1F6` | Nested surfaces, badges, filter pills |
| `--color-border` | `#DCE1EB` | 1px hairline borders |
| `--color-text` | `#11141B` | Primary dark ink |
| `--color-text-muted` | `#525B6C` | Muted Slate secondary text |
| `--color-primary` | `#6B47F5` (`hover: #5835DF`) | Plasma Violet UI fills & buttons (`--color-primary-text: #5835DF`) |
| `--color-accent` | `#E5602B` (`hover: #CC4D1B`) | Ember UI fills & badges (`--color-accent-text: #C2410C` for AA text) |
| `--color-signal` | `#0891B2` | Signal Cyan UI focus rings (`--color-signal-text: #0E7490` for AA text) |

### Semantic Status & Gradients
- `--color-success`: `#22C55E` (`--color-success-text: #166534` in light mode) — reserved strictly for the **in-stock live LED dot** and confirmation states
- `--color-warning`: `#F59E0B` (`--color-warning-text: #92400E` in light mode) — low stock (`<= 3`), Outside-Valley delivery alerts, sun toggle icon
- `--color-danger`: `#EF4444` (`--color-danger-text: #B91C1C` light, `#F87171` dark) — validation errors & destructive removals
- `--brand-gradient`: `linear-gradient(135deg, #7C5CFF, #22D3EE)` — brand wordmark, scroll-progress bar, `Battlestation` gradient text
- `--deal-gradient`: `linear-gradient(135deg, #7C5CFF, #FF4D8D 55%, #FF7A45)` — offers section & festive deals

---

## Brand Logo & Icon Suite

- **Master Raster Mark:** [`public/brand/gamedeals-logo.png`](../public/brand/gamedeals-logo.png) (`680x383` cropped from `Minimal White Game Controller Icon.png`, transparent background with minimal white controller silhouette and black buttons).
- **Adaptive Dark/Light Contrast + Global Shining Theme Wordmark & Navbar/Footer Sub-Badge:** [`GameDealsLogo`](../src/views/components/common/gamedeals-logo.view.jsx) renders `/brand/gamedeals-logo.png` with `invert dark:invert-0` so the emblem displays as a crisp black controller with white buttons in Light/White mode and a crisp white controller with black buttons in Dark mode—guaranteeing sharp contrast in both themes with zero box wrapper. Both `<GameDealsLogo />` and inline `<GameDealsText />` render `"GAME DEALS"` globally with `.dt-gamedeals-shine` (pure gradient color shine sweeping infinitely across Plasma Violet → Signal Cyan without text movement). Only **Navbar** (`SiteHeader`) and **Footer** (`SiteFooter`) pass `showBadge` to render `"NEPAL"` + an emerald-outlined `"GEAR STORE"` badge beneath `"GAME DEALS"`; all other pages render `"GAME DEALS"` cleanly without the sub-badge.
- **Generated Web & PWA Icons (`public/`):** `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png` (`180x180`), `icon-192.png`, `icon-512.png`, and `site.webmanifest`, linked in `index.html` with `?v=gd2` cache-busting parameters so browser tabs refresh immediately.

---

## WCAG AA Contrast Audit

Verified across all surface backgrounds (`#0B0D12`, `#12151C`, `#1A1E28` in dark; `#F7F8FB`, `#FFFFFF`, `#EEF1F6` in light):

| Theme Pair | vs `--color-bg` | vs `--color-surface` | vs `--color-surface-2` | WCAG Compliance |
|---|---|---|---|---|
| **Dark `--color-text` (`#F2F4F8`)** | `17.65:1` | `16.59:1` | `15.13:1` | AAA (all text sizes) |
| **Dark `--color-text-muted` (`#9AA3B2`)** | `7.64:1` | `7.18:1` | `6.55:1` | AA/AAA (all text sizes) |
| **Dark `--color-primary` (`#7C5CFF`)** | `4.47:1` | `4.20:1` | `3.83:1` | AA Large/UI (`>= 3.0:1`); `--color-primary-text` (`#9B84FF`) raises small text to `6.61` / `6.21` / `5.66:1` (AA/AAA) |
| **Dark `#FFFFFF` on `--color-primary` (`#7C5CFF`)** | `4.35:1` | — | — | AA Large/Bold UI button (`>= 3.0:1`, semi-bold text) |
| **Dark `--color-accent` (`#FF7A45`)** | `7.52:1` | `7.06:1` | `6.44:1` | AA/AAA (`#0B0D12` ink on `#FF7A45` = `7.52:1`) |
| **Dark `--color-signal` (`#22D3EE`)** | `10.75:1` | `10.11:1` | `9.22:1` | AAA |
| **Dark `--color-success` (`#22C55E`)** | `8.53:1` | `8.02:1` | `7.31:1` | AAA |
| **Dark `--color-warning` (`#F59E0B`)** | `9.05:1` | `8.50:1` | `7.76:1` | AAA |
| **Dark `--color-danger` (`#EF4444`) / `--color-danger-text` (`#F87171`)** | `5.16` / `7.03:1` | `4.85` / `6.60:1` | `4.43` / `6.02:1` | `--color-danger-text` lifts `surface-2` pairs above `4.5:1` AA |
| **Light `--color-text` (`#11141B`)** | `17.35:1` | `18.43:1` | `16.27:1` | AAA |
| **Light `--color-text-muted` (`#525B6C`)** | `6.44:1` | `6.84:1` | `6.04:1` | AA |
| **Light `--color-primary` (`#6B47F5`) / `--color-primary-text` (`#5835DF`)** | `5.14` / `6.61:1` | `5.46` / `7.02:1` | `4.82` / `6.20:1` | AA (`#FFFFFF` on `#6B47F5` = `5.46:1` AA) |
| **Light `--color-accent` (`#E5602B`) / `--color-accent-text` (`#C2410C`)** | `3.27` / `4.88:1` | `3.48` / `5.18:1` | `3.07` / `4.57:1` | UI (`>=3.0:1`) / Small text (`>=4.5:1` via `--color-accent-text`); `#11141B` on `#E5602B` = `5.30:1` |
| **Light `--color-signal` (`#0891B2`) / `--color-signal-text` (`#0E7490`)** | `3.47` / `5.05:1` | `3.68` / `5.36:1` | `3.25` / `4.73:1` | Focus rings (`>=3.0:1`) / Links (`>=4.5:1` via `--color-signal-text`) |
| **Light semantic `-text`: `success #166534`, `warning #92400E`, `danger #B91C1C`** | `6.71` / `6.68` / `6.09:1` | `7.13` / `7.09` / `6.47:1` | `6.30` / `6.26` / `5.71:1` | All pass WCAG AA (`>= 4.5:1`) |

---

## Typography, Spacing & Elevation
- **Headings (`--font-heading`):** `'Space Grotesk', system-ui, sans-serif` — H1 `36px` mobile / `56px` desktop, H2 `28px`/`40px`, tracking `-0.02em`.
- **Body (`--font-body`):** `'Inter', system-ui, sans-serif` — `16px` base, line height `1.6`.
- **Technical / Prices / Badges (`--font-mono`):** `'JetBrains Mono', ui-monospace, monospace`.
- **Layout:** `1280px` max container (`16px` mobile gutter, `24px` tablet/desktop gutter), radius tokens (`8px` control, `16px` card, `999px` pill), minimum `44px` interactive touch height.
- **Shadows:** Colored glows replace neutral gray shadows (`shadow-card-hover` for Plasma Violet cards, `shadow-ember-glow` for Offer/Deal cards).

---

## Motion System

### Easing & Duration Tokens (`src/styles/motion-tokens.css`, `tailwind.config.js`)
| Token | Value | Tailwind Utility | Purpose |
|---|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | `ease-dt-out` | Entrances, reveals, drawers opening, card hovers |
| `--ease-in` | `cubic-bezier(0.64, 0, 0.78, 0)` | `ease-dt-in` | Exits (~20% shorter than entrances) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | `ease-dt-in-out` | Toggles, grid accordions, circular theme switch |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `ease-dt-spring` | Tactile pops, badge ping, tilt settle, sun rays |
| `--dur-fast` | `120ms` | — | Active press states (`scale(0.92)`–`scale(0.98)`) |
| `--dur-base` | `200ms` | — | Hover fades, sliding indicators, small pills |
| `--dur-medium` | `320ms` | — | Drawers, dialogs, accordions, theme icon swap |
| `--dur-slow` | `500ms` | — | Scroll reveals (`Hex Reveal`), confirmation card |
| `--dur-hero` | `800ms` | — | Navbar left-to-right expansion & hero cascade |

### Engineering Rules
1. **GPU-Composited Default:** Animate `transform` and `opacity` only. Documented exceptions strictly limited to `stroke-dashoffset` (confirmation checkmark SVG draw) and `grid-template-rows` (`AccordionPanel`). Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
2. **Smooth Theme & Scroll Performance:** Theme transitions apply cleanly to layout shells rather than wildcard `*` selectors to prevent style recalc lag. Product cards use lightweight CSS hover lifts (`.dt-product-card`) instead of continuous mouse-tracking `preserve-3d` layers.
3. **Fine Pointer & Touch Separation:** Magnetic CTA pulls and primary light sweeps sit behind `@media (hover: hover) and (pointer: fine)` + runtime media query checks. Touch viewports retain fast tactile press feedback (`active:scale`).
4. **Reduced Motion (`prefers-reduced-motion: reduce`):** Disables hover card lifts, hero parallax, magnetic pull, fly-to-cart, hex confetti, marquee scrolling, wordmark shimmer, skeleton shimmer, LED halos, accent sweeps, and toast countdown movement, collapsing transitions/animations to `<= 120ms` simple fades.
5. **Zero Layout Shift:** Verified at `CLS = 0` in Chromium headless checks; overlays remain mounted in the DOM with `visibility: hidden` + native `.inert` when closed.

### Where Each Animation Lives
| Feature / Pattern | Styles (`src/styles/`) | Controllers / Utils (`src/`) | Primary Views (`src/views/`) |
|---|---|---|---|
| **Theme Switch + GPU Icon Swap + Anti-flash** | `.dt-theme-switching` non-icon transition suppression; GPU `Sun`/`Moon` `[data-theme-icon]` rotate/scale; CSS-only dark hex body grid | `theme.controller.js`, `theme-transition.util.js`, inline script in `index.html` | `theme-toggle.view.jsx`, `site-header.view.jsx` |
| **Navbar Pill & Hover Action Links** | `.dt-navbar-pill`, `.dt-navbar-expand-ltr`, `.dt-logo-pop-left`, `.dt-logo-pop-center`, `.dt-nav-step`, `.dt-link-pill` | `header-scroll.controller.js` | `site-header.view.jsx` (3-slot mobile bar + desktop nav), all section/page action links |
| **Scroll Progress & Route Fade** | `.dt-scroll-progress`, `.dt-route-in` | Inline `requestAnimationFrame` scroll listener | `scroll-progress.view.jsx`, `main.layout.jsx` |
| **Hex Reveal (Viewport Stagger)** | `.dt-reveal`, `--stagger-index` (50ms cap 4) | `use-in-view.controller.js` (`threshold: 0.04` self-observing cards/blocks, fire once) | `reveal.view.jsx`, all Home sections (`new-arrivals`, `offers`, `brand-marquee`, `top-gear`, `festival-promo`, `bento-grid`, `commitment-banner`, `faq`) |
| **Product Cards & Primary CTAs** | `.dt-product-card`, `.dt-product-card-deal`, `.dt-btn-sweep`, `.dt-check-pop` | `use-magnetic.controller.js` | `product-card.view.jsx` (`default` & `compact`), `button.view.jsx`, `hero.section.jsx`, `cart-drawer.view.jsx`, `address-step.view.jsx` |
| **Fly-to-Cart, Badge Ping & Count Roll** | `.dt-badge-ping`, `.dt-ember-ring`, `.dt-number-roll` | `fly-to-cart.util.js`, `cart.controller.js` | `product-card.view.jsx`, `purchase-panel.view.jsx`, `site-header.view.jsx`, `mobile-tab-bar.view.jsx` |
| **Mounted Overlays, Drag Sheet & Focus Traps** | `.dt-stagger-row`, `.dt-menu-stagger`, `.dt-toast-countdown` | `use-dialog-a11y.controller.js`, `toast.controller.js` | `cart-drawer.view.jsx`, `cart-item.view.jsx`, `mobile-menu-drawer.view.jsx`, `mobile-filter-sheet.view.jsx`, `modal.view.jsx`, `search-modal.view.jsx`, `toast.view.jsx` |
| **CSS Grid Accordions & Sliding Pills** | `.dt-sliding-pill`, `.dt-dropdown-pop`, `.dt-dropdown-item` | `use-sliding-indicator.controller.js` | `accordion-panel.view.jsx` (FAQ, PurchasePanel, Checkout, CategoriesDropdown, FilterSidebar, OrderSummary, Login, Compare), `compare.page.jsx` |
| **Hero Choreography, Dual-Row Marquee & Carousels** | `.dt-hero-word-mask`, `.dt-hero-word`, `.dt-word-color-sweep`, `.dt-word-color-lock`, `.dt-spotlight-brand`, `.dt-spotlight-bar`, `.dt-float-gentle`, `.dt-rgb-wave`, `.dt-monitor-scan`, `.dt-key-wave`, `.dt-promo-sheen`, `.dt-marquee-left`, `.dt-marquee-right`, `.dt-thin-scroll`, `.dt-accent-sweep`, `.dt-pcb-divider` | `requestAnimationFrame` lerped pointer spotlight + 3-deg SVG tilt | `hero.section.jsx`, `new-arrivals.section.jsx`, `brand-marquee.section.jsx` (2-row white-on-black marquee), `top-gear.section.jsx`, `offers.section.jsx`, `festival-promo.section.jsx`, `main.layout.jsx` |
| **Product Gallery, Stock LED & Reviews** | `.dt-gallery-fade`, `.dt-led-halo`, `.dt-number-roll`, `scaleX` review bars | `use-count-up.controller.js`, `use-in-view.controller.js` | `image-zoom-gallery.view.jsx`, `purchase-panel.view.jsx`, `review-list.view.jsx` |
| **Checkout Confirmation, Errors, Compare & Testers** | `.dt-confirm-card`, `.dt-checkmark-*`, `.dt-error-shake`, `.dt-ripple`, `.dt-eq-bar`, `.dt-speaker-ring`, `.dt-speaker-cone-pulse` | `hex-confetti.util.js`, `hardware-tester.controller.js`, `keyboard-layout.constant.js` | `checkout.page.jsx`, `checkout-confirmation.view.jsx`, `login-form.view.jsx`, `keyboard/mouse/controller/audio-tester.view.jsx`, `compare.page.jsx` |
| **Mobile RGB Light Line ("Test Gear")** | `.dt-rgb-line-wrap`, `.dt-rgb-line-glow-wrap`, `.dt-rgb-line-track` (`200%` seamless `translateX(-50%)` 7s loop + blurred underglow, static on reduced motion) | Pure GPU CSS keyframe (`dt-rgb-flow`) | `rgb-light-line.view.jsx` inside `mobile-menu-drawer.view.jsx` and `< md` heading on `hardware-tester.page.jsx` |
