<p align="left">
  <img src="public/brand/gamedeals-logo.png" alt="GAME DEALS logo" width="80" height="45" />
</p>

# GAME DEALS — Gaming Gear & PC Accessories Storefront

> **Build Your Battlestation.** · Level up your setup — genuine gaming gear, delivered across Nepal.  
> Frontend-only e-commerce web application built with strict **MVC architecture** in ES2022 JavaScript, React 18, Vite 6, Tailwind CSS 3, Zustand 5, and React Router v6.
>
> **Note:** Student learning project. Not affiliated with or endorsed by any commercial store.

---

## Product Visuals Note (Placeholder Artwork Used Instead of Real Photos)

**We have not used real external product photographs (`.jpg`, `.png`, `.webp`) in this version.**  
Instead, **100% of product artwork, logos, and section graphics are custom-coded SVG (Scalable Vector Graphics) illustrations paired with CSS gradient lighting**.

### Where All Visuals Live & What Each File Does
| Visual Component | File Path | What Code It Contains |
| :--- | :--- | :--- |
| **Product Art Generator** | [`src/views/components/common/product-visual.view.jsx`](src/views/components/common/product-visual.view.jsx) | `ProductVisual` component defining **33 color gradient palettes** (`THEME_PALETTES`, e.g., `violet-keyboard`, `cyan-mouse`, `amber-controller`) and custom SVG hardware shapes per category (keyboard, mouse, audio/earbuds, monitor, mousepad, controller, studio deck, switches, webcam, power bank, cable). Rendered with `showLabels={false}` on product cards (so cards stay image-clean) and gallery view labels (`Studio Front`, `Top Profile`, `Detail Macro`, `Spec Blueprint`) on the product zoom gallery. |
| **Store Brand Logo** | [`src/views/components/common/gamedeals-logo.view.jsx`](src/views/components/common/gamedeals-logo.view.jsx) & [`public/brand/gamedeals-logo.png`](public/brand/gamedeals-logo.png) | Cropped **GAME DEALS** transparent game-controller emblem (`680x383` from `Minimal White Game Controller Icon.png`) rendered with CSS `invert dark:invert-0` for crisp visibility in both Light and Dark modes (`variant="full" | "icon"`, `size="sm" | "md" | "lg"`, `showBadge` on Navbar & Footer only for `NEPAL` + green-outlined `GEAR STORE`), alongside global infinite-shining `<GameDealsText />`, `<GameDealsCopy />`, generated `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, and `public/site.webmanifest` (`?v=gd2` cache-busted). |
| **Hero Keyboard Artwork** | [`src/views/components/sections/hero.section.jsx`](src/views/components/sections/hero.section.jsx) | Interactive custom 75% mechanical keyboard SVG with rotary encoder ring, mini TFT HUD bar indicators, and rAF-lerped 3° pointer tilt + RGB border wave. |
| **Brand Spotlight Promo Artwork** | [`src/views/components/sections/brand-marquee.section.jsx`](src/views/components/sections/brand-marquee.section.jsx) | Animated levitating mini esports keyboard + glowing wireless mouse SVG (`dt-float-gentle`, sequential key light wave, scanner sweep, and pulsing mouse wheel). |
| **Top Gear Desk Setup SVG** | [`src/views/components/sections/top-gear.section.jsx`](src/views/components/sections/top-gear.section.jsx) | Animated curved QHD monitor, telemetry equalizer HUD, XL RGB desk mat, backlit mechanical keyboard, wireless mouse, and studio speakers SVG. |
| **Dark-Mode Hex Canvas Pattern** | [`src/styles/global.css`](src/styles/global.css) | Pure CSS `html.dark body` inline SVG data-URI hexagon tile (`60x52`, `4%` opacity) avoiding layout reflow on theme toggle. |
| **UI Icons** | Package `lucide-react` (`^0.469.0`) | Crisp vector icons across navigation buttons, cart, filters, ratings, checkout steps, and theme toggle. |

> **Replacing with real photos later:** Adding an image URL field inside `src/data/products.data.json` and updating `ProductVisual` cleanly swaps all SVG illustrations across cards, galleries, search, compare, and cart without modifying pages or controllers.

---

## Key Features & Storefront Highlights

- **Signature Plasma + Ember Theme (Dark default / Light):**
  - Anti-flash inline `<script>` in `index.html` restores saved or OS preference before React renders.
  - Zero-lag atomic White ↔ Dark switching (`src/controllers/theme.controller.js`, `src/utils/theme-transition.util.js`) with a GPU-composited `Sun`/`Moon` icon transition in `theme-toggle.view.jsx`.
  - Tailwind RGB channel tokens (`--rgb-*` in `src/styles/design-tokens.css` mapped in `tailwind.config.js`) enable opaque/frosted `/opacity` utilities and Signal Cyan (`#22D3EE` / `#0891B2`) keyboard focus rings.
- **Nepal E-Commerce Pricing & Checkout Logic:**
  - All pricing formatted cleanly in **Nepalese Rupees (`NPR`)** (`src/utils/format-price.util.js`).
  - Supports **all 77 districts of Nepal** (`src/data/districts.data.json`), Nepali phone validation (`98`/`97` + 8 digits in `nepal-phone-validator.util.js`), Inside Kathmandu Valley fixed **NPR 100** shipping vs. Outside Valley **10% product advance**, mock promo coupons (`HEX10`), and prefilled **WhatsApp Checkout** links (`whatsapp-order-message.util.js`).
- **Interactive Browser Test Gear & Gear Comparison:**
  - Live real-feel diagnostics (`src/views/pages/hardware-tester.page.jsx`, preserving progress across tabs) for a **104-key ANSI Keyboard** (`event.code` L/R modifier separation, 3D beveled keycaps, OLED lock telemetry, safe focus-gated `preventDefault`), **Pointer-Trail Mouse** (5-button SVG monitor, DPI-aware `<canvas>` quadratic-curve glowing fading pen trail, X/Y readout, wheel direction arrows, Hz gauge), **Controller** (Gamepad API thumbsticks & triggers), and **Stereo Speaker / Audio** (dual studio speakers, lazy `AudioContext`, `StereoPannerNode`, `AnalyserNode` waveform canvas, concentric speaker sound rings, capped safe volume).
  - Mobile-only continuous rainbow RGB light strip (`src/views/components/common/rgb-light-line.view.jsx`) below the `"Test Gear"` heading on `< 768px` screens.
  - Same-category side-by-side 2–3 product comparison (`src/views/pages/compare.page.jsx`) with `"Only differences"` toggle and best-value highlighting.
- **Purposeful GPU Motion System:**
  - Zero extra animation dependencies: CSS keyframes + `requestAnimationFrame` + Web Animations API (`fly-to-cart.util.js`, `hex-confetti.util.js`), accessible `inert`/focus-trapped overlays (`use-dialog-a11y.controller.js`), CSS Grid accordions (`accordion-panel.view.jsx`), and full `@media (prefers-reduced-motion: reduce)` support.

---

## Tech Stack

- **Language:** JavaScript (ES2022 modules, JSDoc `@typedef` annotations, no TypeScript)
- **UI & Routing:** React 18 (`react@^18.3.1`, `react-dom@^18.3.1`), React Router v6 (`react-router-dom@^6.28.0`)
- **State Management:** Zustand 5 (`zustand@^5.0.2`)
- **Styling & Icons:** Tailwind CSS 3 (`tailwindcss@^3.4.17`), PostCSS, Autoprefixer, `lucide-react` (`^0.469.0`)
- **Build & Dev Tooling:** Vite 6 (`vite@^6.2.0`)
- **Quality & Testing:** Vitest (`^2.1.8`), React Testing Library (`^16.1.0`), `jsdom`, ESLint 9, Prettier 3

---

## Strict MVC Architecture Rules

```text
Constants & Utils  ──▶  Models (entities & pure business rules)
                            │
                            ▼
Data (static JSON) ──▶  Services (only layer reading JSON / localStorage)
                            │
                            ▼
                      Controllers (Zustand stores & React hooks — ZERO JSX)
                            │
                            ▼
                   Routes & Views (Layouts, Pages & presentational Components)
```

---

## Complete File-by-File Guide (All 166 Tracked Files)

### 1. Root Configuration, Entry, Brand Icons & Documentation Files
| File | Role / Purpose | What Code & Data It Contains |
| :--- | :--- | :--- |
| `index.html` | HTML shell & theme bootstrap | Inline `<script>` migrating prior legacy theme keys (`dopetech_theme_v1`, `hexgear_theme_v1`) into `gamedeals_theme_v1` and toggling `html.dark` before paint (zero flash), Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`), SEO/Open Graph meta tags (`/brand/gamedeals-logo.png?v=gd2`), cache-busted favicons (`favicon-32.png`, `favicon-16.png`, `favicon.ico`, `apple-touch-icon.png`), `site.webmanifest?v=gd2`, and `<div id="root">` mounting `src/main.jsx`. |
| `package.json` | Project manifest & npm scripts | Package name `gamedeals-project-frontend`, dependencies (`react`, `react-dom`, `react-router-dom`, `zustand`, `lucide-react`), devDependencies (`vite`, `vitest`, `eslint`, `prettier`, `tailwindcss`), and scripts (`dev`, `build`, `preview`, `test`, `test:watch`, `lint`, `format`, `format:check`). |
| `package-lock.json` | Dependency lockfile | Exact resolved npm package dependency tree. |
| `vite.config.js` | Bundler & test runner config | Configures `@vitejs/plugin-react` for Vite dev/build and Vitest `jsdom` environment + `src/test-setup.js`. |
| `tailwind.config.js` | Tailwind CSS v3 theme map | Maps CSS variables (`rgb(var(--rgb-*) / <alpha-value>)`) to semantic color names (`bg`, `surface`, `surface-2`, `primary`, `accent`, `signal`, etc.), fonts (`heading`, `sans`, `mono`), shadows, motion easings, and keyframe animations. |
| `postcss.config.js` | CSS compiler pipeline | Enables `tailwindcss` and `autoprefixer` plugins. |
| `eslint.config.js` | Linter configuration | Flat ESLint 9 config enforcing ES2022 React Hooks rules (`react-hooks`), `no-console`, `no-unused-vars`, and Vitest globals. |
| `.prettierrc` | Code formatter rules | Prettier formatting settings (`semi: true`, `singleQuote: true`, `tabWidth: 2`, `printWidth: 100`). |
| `.gitignore` | Git ignore rules | Excludes `node_modules/`, `dist/`, logs, `.vscode/*`, and OS files from Git. |
| `README.md` | Project documentation | Complete project setup, architecture overview, placeholder SVG media explanation, brand asset reference, and file inventory. |
| `context_prompt.txt` | Project context & progress log | Exhaustive project specification, chronological completed work log including the **GAME DEALS** rebrand, small-to-big technical inventory, folder map, and next steps. |
| `docs/ARCHITECTURE.md` | Architecture specification | Documents MVC layer dependency boundaries, storage key migration, tester lifecycle, and data flow (`New Arrivals` async trace). |
| `docs/DESIGN_SYSTEM.md` | Design & Motion System spec | Full Light/Dark Plasma + Ember color hexes, verified WCAG AA contrast table, **GAME DEALS** adaptive logo visibility framing, easing/duration tokens, and animation mapping table. |
| `docs/REFERENCE_ANALYSIS.md` | Layout & flow reference | Full breakdown of header, home sections, listing/detail pages, cart/checkout flows, tester tools, and mobile specs. |
| `public/brand/gamedeals-logo.png` | Official logo asset | Cropped transparent PNG **GAME DEALS** game-controller emblem (`680x383`) served statically at `/brand/gamedeals-logo.png` and inverted automatically in Light mode via `invert dark:invert-0`. |
| `public/favicon.ico` | Legacy/browser tab icon | Multi-size (`16x16` + `32x32`) ICO favicon generated from the official logo. |
| `public/favicon-16.png` & `public/favicon-32.png` | Crisp PNG tab icons | `16x16` & `32x32` PNG favicons referenced by `index.html` (`?v=gd2`). |
| `public/apple-touch-icon.png` | iOS home screen icon | `180x180` rounded-corner app icon referenced by `index.html`. |
| `public/icon-192.png` & `public/icon-512.png` | PWA / Android icons | `192x192` and `512x512` PNG app icons declared in `site.webmanifest`. |
| `public/site.webmanifest` | Web app manifest | Defines **GAME DEALS** app name, `#0B0D12` theme/background colors, and PWA icons. |

### 2. Core Entry, Routing & Styles (`src/`)
| File | Layer | What Code & Functionality It Contains |
| :--- | :--- | :--- |
| `src/main.jsx` | Entry | Calls React 18 `createRoot(document.getElementById('root')).render(<App />)` and imports `src/styles/global.css`. |
| `src/App.jsx` | Root View | Mounts `<BrowserRouter>` and `<AppRoutes />`, synchronizing root theme class via `useThemeController` and `applyThemeToDocument`. |
| `src/test-setup.js` | Test Config | Imports `@testing-library/jest-dom/vitest` and configures `matchMedia` / `IntersectionObserver` mocks for Vitest. |
| `src/routes/app-routes.config.jsx` | Routing | Defines `AppRoutes` using `<Routes>` wrapping `<MainLayout>` across Home (`/`), catalog (`/products`, `/categories`, `/brands`, `/brands/:brand`), tools (`/hardware-tester`, `/compare`), account (`/account`, `/account/orders`), `/checkout`, 9 info/policy pages, `/:category`, `/:category/:slug`, `/products/:slug`, and 404 (`*`). |
| `src/styles/design-tokens.css` | Styles | Defines Light (`:root`) and Dark (`html.dark`) tokens as both hex `--color-*` and RGB channel `--rgb-*` properties, `--brand-gradient`, `--deal-gradient`, and font/radius tokens. |
| `src/styles/motion-tokens.css` | Styles | Defines easing curves (`--ease-out`, `--ease-in`, `--ease-in-out`, `--ease-spring`) and durations (`--dur-fast` `120ms` to `--dur-hero` `800ms`). |
| `src/styles/animations.css` | Styles | Defines GPU keyframes (`dt-word-up`, `dt-word-color-sweep`, `dt-word-color-lock`, `dt-badge-ping`, `dt-monitor-scan`, `dt-key-wave`, `dt-float-gentle`, `dt-promo-sheen`, `dt-stroke-draw`, `dt-eq-bar`, `dt-speaker-ring`, `dt-speaker-cone-pulse`, `dt-rgb-flow`, `dt-error-shake`, etc.), `.dt-product-card` hover rules, `@media (hover: hover) and (pointer: fine)` isolation, and `@media (prefers-reduced-motion: reduce)` guards. |
| `src/styles/global.css` | Styles | Imports tokens and animations before `@tailwind` directives; defines `.dt-container`, `.dt-card`, `.dt-link-pill`, `.dt-thin-scroll`, `.dt-pcb-divider`, base typography, and Signal Cyan `*:focus-visible` focus rings. |

### 3. Constants (`src/constants/`)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/constants/app-config.constant.js` | `STORE_INFO`, `STORAGE_KEYS`, `SERVICE_SIMULATION`, `UI_LIMITS`, `PRICE_FILTER_RANGES`, `SORT_OPTIONS` | **GAME DEALS** brand copy (`NAME`, `WORDMARK`, `SUBTITLE_BADGE: "NEPAL GEAR STORE"`), Lalitpur store location, `support@gamedeals.com.np`, `localStorage` keys (`gamedeals_theme_v1`, `gamedeals_cart_v1`, `gamedeals_auth_session_v1`, etc.), `300-600ms` latency constants, NPR filter brackets, and sort options. |
| `src/constants/delivery-rules.constant.js` | `DELIVERY_ZONES`, `DELIVERY_RULES`, `MOCK_COUPONS` | Inside Valley (`NPR 100` fixed) vs. Outside Valley (`10%` product advance) constants and coupon discount configuration (`HEX10` = 10% off up to NPR 1,500). |
| `src/constants/keyboard-layout.constant.js` | `ANSI_MAIN_ROWS`, `ANSI_NAV_CELLS`, `ANSI_NUMPAD_CELLS`, `ALL_ANSI_KEY_CODES`, `KEYBOARD_PREVENT_DEFAULT_CODES` | Complete 104-key physical ANSI layout grid units (`event.code` mappings) and focus-gated page-scroll prevention codes. |
| `src/constants/route-paths.constant.js` | `ROUTE_PATHS`, `buildBrandRoute`, `buildCategoryRoute`, `buildProductRoute` | Centralized URL path constants and route helper functions used by links and redirects. |

### 4. Static Mock Database (`src/data/`)
| File | Structure | What Data It Contains |
| :--- | :--- | :--- |
| `src/data/products.data.json` | JSON Array (`70` items) | Complete product catalog (name, slug, category, brand, visualTheme, price/oldPrice in NPR, stock, rating, variants, features, specs, `isNew`, `isTopGear`). |
| `src/data/categories.data.json` | JSON Array (`20` items) | All 20 store hardware categories (slug, name, `lucide-react` icon name, description, `isPrimary` flag for mega menu). |
| `src/data/brands.data.json` | JSON Array (`16` items) | Partner hardware brands (Razer, Ajazz, Aula, Keychron, Logitech, HyperX, GuliKit, Anker, BenQ, etc.) with slug, origin country, tagline, and `featured` flag. |
| `src/data/districts.data.json` | JSON Array (`77` items) | Official list of all 77 districts of Nepal with Valley/Outside-Valley zone mapping (`Kathmandu`, `Lalitpur`, `Bhaktapur` marked Inside Valley). |
| `src/data/reviews.data.json` | JSON Array (`179` items) | Customer product reviews with ratings (1–5), reviewer names, dates, verified flags, and comments mapped by `productId`. |
| `src/data/faqs.data.json` | JSON Array (`4` items) | Storefront FAQ entries covering delivery rules across Nepal, Lalitpur store address, payment options, and genuine product authenticity. |

### 5. Models (`src/models/` — Pure Entities & Business Rules)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/models/product.model.js` | `isProductInStock`, `getEffectivePrice`, `getProductSavings`, `filterProducts`, `sortProducts` | JSDoc `@typedef Product` plus pure functions evaluating stock status, NPR savings, multi-facet catalog filtering (category/brand/price/availability/query), and sorting. |
| `src/models/category.model.js` | `partitionNavCategories` | JSDoc `@typedef Category` / `Brand` and helper splitting primary mega-menu categories (first 14 visible vs expandable extra 6). |
| `src/models/cart.model.js` | `buildCartItemKey`, `clampCartQuantity`, `calculateCartTotals` | Cart line-item key builder (`productId::variantId`), stock-bounded quantity clamping, and total item/NPR subtotal calculation. |
| `src/models/order.model.js` | `evaluateCoupon`, `calculateOrderPricing`, `generateOrderNumber` | Promo coupon validation (`HEX10`), Inside vs. Outside Valley fee & 10% advance payable calculations, and readable order ID generator (`GD-...`). |
| `src/models/review.model.js` | `summarizeReviews` | Aggregates average rating score, review count, and 5-to-1 star distribution percentages for product pages. |
| `src/models/user.model.js` | `validateAuthCredentials` | Email format, minimum 6-char password, and Sign-Up full name validation logic. |

### 6. Services (`src/services/` — Only Layer Accessing Data & Storage)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/services/local-storage.service.js` | `readStorage`, `writeStorage`, `removeStorage`, `migrateLegacyStorageKeys` | Exception-safe `localStorage` JSON wrapper plus automatic one-time migration copying prior legacy (`dopetech_*`, `hexgear_*`) keys into `gamedeals_*` keys. |
| `src/services/local-storage.service.test.js` | *(Unit Tests)* | 2 Vitest tests verifying one-time legacy storage key migration and non-overwrite protection. |
| `src/services/product.service.js` | `triggerNextProductServiceFailure`, `fetchAllProducts`, `fetchNewArrivals`, `fetchDiscountedOffers`, `fetchProductDetail`, `getCategoriesSync`, `getBrandsSync`, `getDistrictsSync`, `getFaqsSync`, `getProductsCatalogSync` | Async catalog data loader reading local JSON with simulated `300-600ms` latency, `AbortSignal` cancellation, and optional `?simulateError=1` testing hook. |
| `src/services/auth.service.js` | `getPersistedSession`, `signInWithEmail`, `signUpWithEmail`, `signInWithGoogleMock`, `signOutSession` | Browser-only demo auth persistence in `localStorage` (`gamedeals_users_v1`, `gamedeals_auth_session_v1`). *(Note: `AuthController.signInWithGoogle` returns a feature-not-applied notice instead of calling the mock Google helper.)* |
| `src/services/order.service.js` | `fetchMockOrders`, `createMockOrder` | Persists and retrieves mock checkout order history in `localStorage` (`gamedeals_orders_v1`) with simulated latency. |

### 7. Pure Utilities & Unit Tests (`src/utils/`)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/utils/format-price.util.js` | `formatPrice`, `calculateSavings` | Formats numbers with comma separators and `NPR ` prefix (`NPR 7,499`) and computes savings. |
| `src/utils/format-price.util.test.js` | *(Unit Tests)* | 3 Vitest tests verifying NPR formatting and zero/invalid savings edge cases. |
| `src/utils/nepal-phone-validator.util.js` | `normalizeNepalPhone`, `validateNepalPhone` | Normalizes `+977` prefixes and validates Nepal 10-digit numbers starting with `98` or `97`. |
| `src/utils/nepal-phone-validator.util.test.js` | *(Unit Tests)* | 3 Vitest tests for valid NTC/Ncell numbers, invalid prefixes, and normalization. |
| `src/utils/whatsapp-order-message.util.js` | `buildWhatsAppOrderMessage`, `buildWhatsAppCheckoutUrl` | Formats ordered items, district, advance payable, and totals into an encoded `https://wa.me/...` checkout link. |
| `src/utils/whatsapp-order-message.util.test.js` | *(Unit Tests)* | 2 Vitest tests validating Cart vs. Outside-Valley message strings and URLs. |
| `src/utils/fly-to-cart.util.js` | `flyToCart` | Web Animations API curved `translate3d` puck flight (`700ms`) from product card / purchase button to the visible `[data-cart-target]` desktop or mobile badge (skips on `prefers-reduced-motion`). |
| `src/utils/hex-confetti.util.js` | `launchHexConfetti` | Creates 14 lightweight SVG hexagons bursting from checkout confirmation badge (`1.2s` GPU WAAPI animation, auto-cleans nodes from DOM). |
| `src/utils/theme-transition.util.js` | `runThemeTransition` | Atomic single-frame theme switch suppressing non-icon transitions via `.dt-theme-switching` (`dt-theme-switching` cleaned up after double `rAF`). |
| `src/utils/theme-transition.util.test.js` | *(Unit Tests)* | 3 Vitest tests verifying `runThemeTransition`, `.dt-theme-switching` lifecycle, and reduced-motion detection. |
| `src/utils/debounce.util.js` | `debounce` | Generic debounce helper with `.cancel()` cleanup for category tab switching and search inputs. |
| `src/utils/slugify.util.js` | `slugify` | Converts display names into URL-safe lowercase hyphenated slugs. |

### 8. Controllers & Unit Tests (`src/controllers/` — Stores & Hooks, Zero JSX)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/controllers/theme.controller.js` | `applyThemeToDocument`, `useThemeController` | Zustand theme store (`dark`/`light`), OS/storage initialization, and `toggleThemeWithTransition`. |
| `src/controllers/cart.controller.js` | `useCartController`, `useCartBadgePing` | Persistent Zustand cart state (`addItem`, `updateQuantity`, `removeItem`, `clearCart`, `openDrawer`/`closeDrawer`) plus coordinated cart-badge ping animation state. |
| `src/controllers/cart.controller.test.js` | *(Unit Tests)* | 3 Vitest tests verifying stock clamping, quantity updates, and removal. |
| `src/controllers/checkout.controller.js` | `validateCheckoutFields`, `useCheckoutController` | 4-step checkout wizard store managing guest/returning entry, Inside/Outside Valley zone sync across 77 districts, coupon evaluation, form field validation, and order placement. |
| `src/controllers/checkout.controller.test.js` | *(Unit Tests)* | 5 Vitest tests verifying delivery fee rules, coupon caps, and Outside-Valley advance calculations. |
| `src/controllers/auth.controller.js` | `useAuthController` | Zustand auth store supporting Email Login/Sign-Up/Sign-Out and returning `false` cleanly on `signInWithGoogle` so the UI displays an unimplemented notice. |
| `src/controllers/compare.controller.js` | `computeBestCompareMetrics`, `buildCompareSpecRows`, `useCompareController` | Zustand store holding up to 3 same-category comparison slots, calculating lowest-price/highest-rating winners, and building spec diff rows. |
| `src/controllers/compare.controller.test.js` | *(Unit Tests)* | 3 Vitest tests covering category enforcement, diff rows, and best-value selection. |
| `src/controllers/hardware-tester.controller.js` | `TESTER_TABS`, `useTesterTabController`, `shouldPreventKeyboardDefault`, `useKeyboardTesterController`, `computeRollingPollingHz`, `useMouseTesterController`, `useControllerTesterController`, `mapVolumePercentToSafeGain`, `useAudioTesterController`, `triggerRippleOnPointerDown` | Browser event hooks for physical ANSI-104 `event.code` tracking with safe `preventDefault`, DPI-aware quadratic-curve `<canvas>` pointer trail & 5-button/Hz monitor, Gamepad API axis/button polling, lazy `AudioContext` + `StereoPannerNode` + `AnalyserNode` stereo speaker synthesis & cleanup, and pointer ripples. |
| `src/controllers/hardware-tester.controller.test.js` | *(Unit Tests)* | 7 Vitest tests verifying ANSI-104 `ShiftLeft`/`ShiftRight`/`Numpad1` codes, shortcut-safe `preventDefault`, mouse click/wheel/Hz tracking, safe Web Audio gain capping, `StereoPannerNode`, and `AudioContext.close()` cleanup. |
| `src/controllers/header-scroll.controller.js` | `evaluateNavbarVisibility`, `useHeaderScrollController` | Scroll direction + first-screen threshold (`50%`) hook driving navbar auto-hide when scrolling down and immediate reveal when scrolling up. |
| `src/controllers/header-scroll.controller.test.js` | *(Unit Tests)* | 4 Vitest tests verifying scroll visibility thresholds and upward reveal. |
| `src/controllers/new-arrivals.controller.js` | `useNewArrivalsController` | Hook fetching New Arrivals by category slug with `debounce`, `AbortController` race protection, and loading/error retry states. |
| `src/controllers/product-list.controller.js` | `useProductListController` | Async catalog loader returning `products`, `categories`, `brands`, loading/error flags, and `retry()`. |
| `src/controllers/product-detail.controller.js` | `useProductDetailController` | Loads single product details, aggregated review stats, related same-category/brand recommendations, selected variant, and stock-capped quantity. |
| `src/controllers/product-filter.controller.js` | `useProductFilterController` | Synchronizes checkbox filters (price, availability, brand, category), sort order, and search query with React Router URL `useSearchParams`. |
| `src/controllers/search.controller.js` | `useSearchController`, `useSearchKeyboardShortcuts` | Zustand instant search state + global keyboard handler (`/` or `Ctrl/Cmd+K` to open, ArrowUp/Down to move, Enter to select). |
| `src/controllers/toast.controller.js` | `useToastController` | Auto-dismissing toast queue store with `pauseToast()`/`resumeToast()` for hover pause. |
| `src/controllers/use-dialog-a11y.controller.js` | `useDialogA11y` | Accessibility hook toggling native `.inert` on closed overlays, trapping `Tab` focus inside open modals/drawers, handling `Escape`, and restoring focus to the opener button. |
| `src/controllers/use-in-view.controller.js` | `useInView` | Fire-once `IntersectionObserver` hook (`threshold` configurable; `0.04` default in `Reveal`) with `intersectionRatio > 0` check and instant reveal when `prefers-reduced-motion: reduce` is active. |
| `src/controllers/use-in-view.controller.test.js` | *(Unit Tests)* | 5 Vitest tests covering `useInView`, low-threshold ratio triggers, `useCartBadgePing`, and `triggerRippleOnPointerDown`. |
| `src/controllers/use-count-up.controller.js` | `useCountUp` | Smooth ease-out cubic `requestAnimationFrame` counter for product rating summary numbers. |
| `src/controllers/use-count-up.controller.test.js` | *(Unit Tests)* | 3 Vitest tests covering decimal interpolation, `active` gating, and reduced motion. |
| `src/controllers/use-magnetic.controller.js` | `useMagnetic` | Fine-pointer `requestAnimationFrame` CTA pull (`<= 8px`) with spring settle on leave (used on Hero CTA, Checkout CTA, Buy Now, and Review Order buttons). |
| `src/controllers/use-sliding-indicator.controller.js` | `useSlidingIndicator` | Measures active tab offsets to move an indicator via `translate3d` + `scaleX` (used on ComparePage category strip). |
| `src/controllers/use-tilt.controller.js` | `useTilt` | Legacy fine-pointer 3D tilt CSS variable hook (retained as optional utility; cards use lightweight `.dt-product-card` hover). |

### 9. Views — Layout Shell & Common Primitives (`src/views/layouts/` & `src/views/components/common/`)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/views/layouts/main.layout.jsx` | `MainLayout` | Renders `<ScrollProgress />`, fixed Dark-theme hex grid SVG, skip-to-content link, `<SiteHeader />`, pathname-keyed `<Outlet />` container (`dt-route-in`), `<SiteFooter />`, `<MobileTabBar />`, `<CartDrawer />`, `<SearchModal />`, and `<ToastBanner />`; scrolls to top on route changes. |
| `src/views/components/common/accordion-panel.view.jsx` | `AccordionPanel` | CSS Grid `grid-template-rows` (`0fr` ↔ `1fr`) + opacity + native `.inert` expandable wrapper. |
| `src/views/components/common/badge.view.jsx` | `Badge` | Pill status badge supporting semantic color tones (`primary`, `accent`, `signal`, `success`, `warning`, `danger`, `neutral`). |
| `src/views/components/common/button.view.jsx` | `Button` | 44px-min accessible button (`primary`, `secondary`, `ghost`, `danger`, `accent`, `signal`), `.dt-btn-sweep` hover gleam, press scale, and width-stable spinner crossfade. |
| `src/views/components/common/error-retry.view.jsx` | `ErrorRetry` | Error alert panel displaying error message and accessible Retry button. |
| `src/views/components/common/gamedeals-logo.view.jsx` | `GameDealsLogo`, `GameDealsText`, `GameDealsCopy` | Renders the transparent `/brand/gamedeals-logo.png` controller emblem with `invert dark:invert-0` so it reads clearly in both Light and Dark modes without any black box (`variant="full" | "icon"`, `size="sm" | "md" | "lg"`, `alt="GAME DEALS logo"`), global `.dt-gamedeals-shine` infinite color-shining `GAME DEALS` wordmark (`GameDealsText` / `GameDealsCopy`), and `showBadge` `NEPAL` + green-outlined `GEAR STORE` sub-badge strictly in Navbar & Footer. |
| `src/views/components/common/rgb-light-line.view.jsx` | `RgbLightLine` | Reusable `3.5px` continuous rainbow RGB strip with blurred glow copy underneath (`mobileOnly` hides at `>= md`), static under reduced motion. |
| `src/views/components/common/info-page-shell.view.jsx` | `InfoPageShell` | Shared card layout wrapper with breadcrumb (`Home / Page`), title, summary, and structured body for policy/editorial pages. |
| `src/views/components/common/modal.view.jsx` | `Modal` | Always-mounted focus-trapped scale dialog used by mobile gallery image zoom. |
| `src/views/components/common/product-visual.view.jsx` | `ProductVisual` | Procedural SVG + radial gradient hardware artwork renderer (documented above). |
| `src/views/components/common/reveal.view.jsx` | `Reveal` | Self-observing viewport scroll-reveal wrapper applying `.dt-reveal`, `--stagger-index`, and `useInView(0.04)` so stacked mobile cards animate as they enter. |
| `src/views/components/common/scroll-progress.view.jsx` | `ScrollProgress` | Fixed 2px top brand-gradient progress bar driven by `requestAnimationFrame` `--scroll-progress` `scaleX`. |
| `src/views/components/common/skeleton.view.jsx` | `ProductCardSkeleton`, `ProductGridSkeleton`, `ProductDetailSkeleton` | Shimmer placeholder layouts sized identically to `ProductCard` and `ProductDetailPage`. |
| `src/views/components/common/toast.view.jsx` | `ToastBanner` | Fixed bottom toast alert with pause-on-hover `scaleX` countdown progress bar and optional `"View Cart"` button. |

### 10. Views — Header, Footer, Cart & Account (`src/views/components/{layout,cart,account,checkout}/`)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/views/components/layout/site-header.view.jsx` | `SiteHeader` | Floating pill sticky header: 3-control mobile bar (Menu left, centered adaptive controller emblem, ThemeToggle right) + full desktop nav (`GAME DEALS` + `NEPAL GEAR STORE` lockup) (`Home`, `All gear`, `Categories`, `Test Gear`, `Account`), search/Instagram/`ThemeToggle`/cart controls, and auto-hide scroll integration. |
| `src/views/components/layout/theme-toggle.view.jsx` | `ThemeToggle` | Accessible Dark/Light `<button>` switching static `Sun` & `Moon` icons smoothly with GPU `transform` + `opacity` rotation/scale. |
| `src/views/components/layout/categories-dropdown.view.jsx` | `CategoriesDropdown` | 3-column desktop mega-menu showing 14 primary hardware categories + `AccordionPanel`-animated `"More (6)"` toggle row. |
| `src/views/components/layout/test-gear-dropdown.view.jsx` | `TestGearDropdown` | 2x2 stacked-icon dropdown linking straight to `/hardware-tester?tab=keyboard|mouse|controller|audio`. |
| `src/views/components/layout/mobile-menu-drawer.view.jsx` | `MobileMenuDrawer` | Always-mounted left slide-out mobile menu drawer with focus trap (`useDialogA11y`), `.inert` closed guard, theme toggle, storefront links, and `<RgbLightLine />` below `"Test Gear"`. |
| `src/views/components/layout/mobile-tab-bar.view.jsx` | `MobileTabBar` | Fixed bottom 5-icon mobile bar (`Home`, `Browse`, `Cart` with `[data-cart-target="mobile"]`, `Account`, `Search`) on screens `< 768px`. |
| `src/views/components/layout/search-modal.view.jsx` | `SearchModal` | Always-mounted live search dialog filtering products instantly with keyboard selection and gliding `translateY` active row highlight. |
| `src/views/components/layout/site-footer.view.jsx` | `SiteFooter` | Clean 4-column storefront footer (`Explore Brands`, `Hardware`, `Support`, `Information`), LALITPUR store info, Instagram link, `"Prices in NPR"` badge, copyright, and motto. |
| `src/views/components/cart/cart-drawer.view.jsx` | `CartDrawer` | Always-mounted right slide-over cart drawer with staggered `<CartItem />` rows, NPR subtotal summary, magnetic Checkout button, and `<WhatsAppCheckoutButton />`. |
| `src/views/components/cart/cart-item.view.jsx` | `CartItem` | Single cart item row displaying mini `ProductVisual`, variant badge, price, stock-limited `-/+` quantity stepper, and smooth `grid-rows` collapse animation when removed. |
| `src/views/components/cart/whatsapp-checkout-button.view.jsx` | `WhatsAppCheckoutButton` | Opens prefilled WhatsApp checkout URL in a new tab using `buildWhatsAppCheckoutUrl`. |
| `src/views/components/account/login-split-panel.view.jsx` | `LoginSplitPanel` | Left branding & perks panel displayed on signed-out `/account` screen. |
| `src/views/components/account/login-form.view.jsx` | `LoginForm` | Email Login / Sign-Up form (`AccordionPanel` Full Name reveal, loading button crossfade, one-shot validation shakes) plus unimplemented notice banner + toast when clicking `"Continue with Google"`. |
| `src/views/components/account/orders-list.view.jsx` | `OrdersList` | Renders persisted order history cards showing order number, status pill, delivery zone, advance breakdown, and items. |
| `src/views/components/checkout/checkout-entry-step.view.jsx` | `CheckoutEntryStep` | Checkout Step 0 allowing guest continuation or returning customer quick email sign-in via `AccordionPanel`. |
| `src/views/components/checkout/delivery-location-step.view.jsx` | `DeliveryLocationStep` | Checkout Step 1 radio selector choosing Inside Kathmandu Valley (`NPR 100`) vs. Outside Valley (`10% advance`). |
| `src/views/components/checkout/contact-step.view.jsx` | `ContactStep` | Checkout Step 2 email & Nepali phone input (`validateNepalPhone`) with one-time shake error highlights. |
| `src/views/components/checkout/address-step.view.jsx` | `AddressStep` | Checkout Step 3 recipient name, full 77 Nepal district selector, street landmark, collapsible `HEX10` coupon `AccordionPanel`, COD/Instagram actions, and magnetic review CTA. |
| `src/views/components/checkout/order-summary.view.jsx` | `OrderSummary` | Persistent right-hand checkout NPR breakdown card with expandable Outside-Valley 10% advance warning panel and WhatsApp helper. |
| `src/views/components/checkout/checkout-confirmation.view.jsx` | `CheckoutConfirmation` | Order confirmation card (`dt-confirm-card`) featuring animated SVG checkmark stroke draw and 14-piece `launchHexConfetti` burst. |

### 11. Views — Product, Listing, Hardware Tester & Home Sections (`src/views/components/{product,listing,hardware-tester,sections}/`)
| File | Exports | What Code It Contains |
| :--- | :--- | :--- |
| `src/views/components/product/product-card.view.jsx` | `ProductCard` | Unified Image-1 card used site-wide: clean artwork (`showLabels={false}`), `"Brand: <brand>"` + rating, 2-line title, NPR price/strikethrough savings, fly-to-cart quick Add button, and lightweight `.dt-product-card` hover lift. |
| `src/views/components/product/product-carousel.view.jsx` | `ProductCarousel` | Horizontal product carousel with desktop (`md+`) `<`/`>` controls and touch-swipe `snap-x` scrolling on mobile for Product Detail related items. |
| `src/views/components/product/image-zoom-gallery.view.jsx` | `ImageZoomGallery` | Multi-angle `ProductVisual` viewer (`0..3`) featuring sliding active thumbnail border, crossfade transitions, desktop 2x hover zoom, and mobile click-to-zoom modal. |
| `src/views/components/product/purchase-panel.view.jsx` | `PurchasePanel` | Product title, pill brand link, live pulsing green/amber stock LED dot, rolling NPR price, variant swatches, quantity stepper, Add to Cart (with fly-to-cart), magnetic Buy Now CTA, expandable Payment/Delivery `AccordionPanel`, and SKU. |
| `src/views/components/product/review-list.view.jsx` | `ReviewList` | Scroll-triggered rating summary (`useCountUp` score + `scaleX` bar distribution) and customer review cards. |
| `src/views/components/product/specs-table.view.jsx` | `SpecsTable` | Alternating striped technical specification rows. |
| `src/views/components/listing/brand-pills.view.jsx` | `BrandPills` | Scrollable brand filter pill chips rendered above catalog grids. |
| `src/views/components/listing/filter-sidebar.view.jsx` | `FilterSidebar` | Checkboxes for NPR Price brackets, Stock Availability, Brands, Categories, clear filters button, and `AccordionPanel` `"Show more"` toggles. |
| `src/views/components/listing/mobile-filter-sheet.view.jsx` | `MobileFilterSheet` | Mobile bottom drawer holding `FilterSidebar` with touch/pointer drag-down dismiss (`>30%` distance or fast flick) and focus trap. |
| `src/views/components/listing/sort-dropdown.view.jsx` | `SortDropdown` | `<select>` sort selector (`Newest`, `Price: low to high`, `Price: high to low`). |
| `src/views/components/listing/empty-results.view.jsx` | `EmptyResults` | Shown on filtered grids returning 0 matches, with a `"Clear all filters"` reset CTA. |
| `src/views/components/hardware-tester/keyboard-tester.view.jsx` | `KeyboardTester` | Realistic 104-key ANSI mechanical keyboard diagram (main 60%+, nav cluster, arrows, 4x5 numpad, OLED lock indicators) highlighting held/tested physical keys with focus banner, `Stop testing` toggle, `Reset`, and mobile scroll hint. |
| `src/views/components/hardware-tester/mouse-tester.view.jsx` | `MouseTester` | Interactive 5-button gaming mouse SVG (LMB/MMB/RMB/X1/X2 + ↑/↓ wheel arrows), 5 click metric tiles, DPI-aware `<canvas>` drawing live fading brand-gradient pointer trail with Clear/Reset, X/Y coordinates, and Hz gauge. |
| `src/views/components/hardware-tester/controller-tester.view.jsx` | `ControllerTester` | Gamepad visual reading live L/R thumbstick XY coordinates with 4-point fading trail, pressure trigger `scaleX` bars, and face button presses. |
| `src/views/components/hardware-tester/audio-tester.view.jsx` | `AudioTester` | Realistic Left/Right studio speaker monitors with concentric GPU sound rings and cone pulses flanking a live `AnalyserNode` waveform canvas, L/L+R/R toggles, and safe capped volume slider. |
| `src/views/components/sections/hero.section.jsx` | `HeroSection` | Centered hero featuring word-by-word masked reveal + continuous infinite word wave & Plasma/Cyan shimmer across `Build` → `Your` → `Battlestation` on all screen sizes, `rAF`-lerped pointer spotlight & 3° tilt mechanical keyboard SVG, magnetic primary CTA, and quick-jump section icons. |
| `src/views/components/sections/new-arrivals.section.jsx` | `NewArrivalsSection` | Image-1 styled horizontal New Arrivals showcase with scrollable category tabs, touch-swipe `snap-x` track on mobile, and desktop-only `<`/`>` buttons. |
| `src/views/components/sections/offers.section.jsx` | `OffersSection` | Overclocked Offers promo header (pulsing Flame badge + `"Browse all deals →"` pill link) and horizontal Ember-highlighted deals shelf with mobile swipe and desktop `<`/`>` buttons. |
| `src/views/components/sections/brand-marquee.section.jsx` | `BrandMarqueeSection` | Animated **Brand Spotlight** header (`Ajazz` shimmer + laser bar), promo poster card + levitating keyboard/mouse SVG, swipeable shelf, and dual-row white-on-black continuous partner logo marquee (`dt-marquee-left` / `dt-marquee-right`) with `"Explore all brands ↗"` inside the container across mobile and desktop. |
| `src/views/components/sections/top-gear.section.jsx` | `TopGearSection` | Hall of Fame showcase pairing an animated desk-setup workstation SVG with a swipeable horizontal product carousel and desktop `<`/`>` buttons. |
| `src/views/components/sections/festival-promo.section.jsx` | `FestivalPromoSection` | Side-by-side Nepal Dashain/Tihar deal card (`HEX10` hint) and Esports Mouse & Desk Mats card. |
| `src/views/components/sections/bento-grid.section.jsx` | `BentoGridSection` | 6-tile staggered asymmetric visual hub linking to Keyboards, Switches, Audio, Mice, Support/Instagram, Compare, and Hardware Tester. |
| `src/views/components/sections/commitment-banner.section.jsx` | `CommitmentBannerSection` | 5 storefront commitment cards (Authentic Warranty, Nepal Dispatch, Advance Transparency, Hardware Testing Lab, Safe Packaging) with animated top light sweep. |
| `src/views/components/sections/faq.section.jsx` | `FaqSection` | Collapsible 4-question accordion backed by `AccordionPanel` and `src/data/faqs.data.json`. |

### 12. Views — All Page Components (`src/views/pages/`)
| File | Exports | Route(s) & Functionality |
| :--- | :--- | :--- |
| `src/views/pages/home.page.jsx` | `HomePage` | `/` — Fetches products once and renders all 10 Home sections separated by `.dt-pcb-divider` traces. |
| `src/views/pages/product-listing.page.jsx` | `ProductListingPage` | `/products`, `/:category`, `/brands/:brand` — Renders upgraded category/brand hero banner card, scrollable sticky desktop `FilterSidebar`, `BrandPills`, `SortDropdown`, product grid, skeleton/error states, and `MobileFilterSheet`. |
| `src/views/pages/product-detail.page.jsx` | `ProductDetailPage` | `/:category/:slug`, `/products/:slug` — Product page composing breadcrumb, `ImageZoomGallery`, `PurchasePanel`, Highlights + `SpecsTable`, 2 `ProductCarousel` shelves, and `ReviewList`. |
| `src/views/pages/categories.page.jsx` | `CategoriesPage` | `/categories` — Staggered grid listing all 20 categories with live product counts. |
| `src/views/pages/brands.page.jsx` | `BrandsPage` | `/brands` — Directory of all 16 partner hardware brands linking to `/brands/:brand`. |
| `src/views/pages/compare.page.jsx` | `ComparePage` | `/compare` — 2–3 product comparison selector, animated sliding category tab pill, optional 3rd slot `AccordionPanel`, `"Only differences"` toggle, and Best Value / Top Rated winner badges. |
| `src/views/pages/hardware-tester.page.jsx` | `HardwareTesterPage` | `/hardware-tester` — Persistent-state `"Test Gear"` workbench keeping Keyboard, Mouse, Controller, and Audio progress alive across tab switches with mobile `<RgbLightLine />` below heading. |
| `src/views/pages/checkout.page.jsx` | `CheckoutPage` | `/checkout` — Multi-step checkout container rendering `scaleX` progress bar, sliding step panels, `OrderSummary`, and `CheckoutConfirmation`. |
| `src/views/pages/account.page.jsx` | `AccountPage` | `/account` — Shows `LoginSplitPanel` + `LoginForm` when signed out, or user dashboard (`Your Orders`, `Continue Shopping`, `Sign out`) when signed in. |
| `src/views/pages/account-orders.page.jsx` | `AccountOrdersPage` | `/account/orders` — Signed-in customer order history page. |
| `src/views/pages/support.page.jsx` | `SupportPage` | `/support` — Customer contact details, Lalitpur store address, hours, and Instagram pill link. |
| `src/views/pages/shipping.page.jsx` | `ShippingPage` | `/shipping` — Inside vs. Outside Kathmandu Valley shipping fee & timeline rules. |
| `src/views/pages/returns.page.jsx` | `ReturnsPage` | `/returns` — 24-hour Dead-on-Arrival / transit damage exchange steps. |
| `src/views/pages/warranty.page.jsx` | `WarrantyPage` | `/warranty` — 1-year limited brand warranty terms and exclusions. |
| `src/views/pages/payments.page.jsx` | `PaymentsPage` | `/payments` — Cash on Delivery, NPR pricing transparency, and 10% Outside Valley advance details. |
| `src/views/pages/care.page.jsx` | `CarePage` | `/care` — Cleaning & maintenance guide for keyboards, switches, mice, headsets, monitors, mats, and controllers. |
| `src/views/pages/about.page.jsx` | `AboutPage` | `/about` — Brand story, mission, and links to catalog & tools. |
| `src/views/pages/privacy.page.jsx` | `PrivacyPage` | `/privacy` — Frontend-only privacy disclosure explaining browser `localStorage` data usage. |
| `src/views/pages/terms.page.jsx` | `TermsPage` | `/terms` — Storefront terms of service & pricing policies. |
| `src/views/pages/not-found.page.jsx` | `NotFoundPage` | `*` — Fallback 404 screen with navigation back to Home and All Gear. |

---

## How to Run Locally

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start local Vite development server (default http://localhost:5173)
npm run dev

# 3. Expose dev or built preview to LAN / Ubuntu server IP
npx vite preview --host 0.0.0.0 --port 5173
```

### All Available Scripts
| Script | What It Runs |
| :--- | :--- |
| `npm run dev` | Launches local Vite dev server with Hot Module Replacement |
| `npm run build` | Compiles production bundle into `dist/` |
| `npm run preview` | Previews compiled `dist/` bundle locally |
| `npm test` | Runs all 12 Vitest unit-test suites once (`43` tests) |
| `npm run test:watch` | Runs Vitest in interactive watch mode |
| `npm run lint` | Runs ESLint across all `.js` and `.jsx` files |
| `npm run format` | Formats `src/` with Prettier |
| `npm run format:check` | Verifies Prettier code style compliance across `src/` |

---

## Future Backend & Real Image Integration

Because all data loading, auth, and persistence live strictly inside `src/services/` (and visuals inside `ProductVisual`), migrating from mock JSON & SVG placeholders to a production backend takes minimal changes:
1. **Real Product Images:** Add photo URLs to `products.data.json` / backend API responses and render `<img>` inside `src/views/components/common/product-visual.view.jsx`.
2. **Catalog & Reviews API:** Replace `simulateNetwork()` + JSON imports in `src/services/product.service.js` with `fetch('/api/products')`.
3. **Real Auth & Google OAuth:** Replace `localStorage` helpers in `src/services/auth.service.js` and enable real OAuth inside `AuthController.signInWithGoogle`.
4. **Orders & Payment Verification:** Replace `createMockOrder`/`fetchMockOrders` in `src/services/order.service.js` with backend `/api/orders` + eSewa / Khalti / Fonepay server verification callbacks.
