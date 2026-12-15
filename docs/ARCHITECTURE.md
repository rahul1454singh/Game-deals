# Architecture Guide — GAME DEALS

## Strict MVC Layering

GAME DEALS enforces strict separation of concerns across every directory in `src/`:

1. **Models (`src/models/`)**
   - Define JSDoc `@typedef` data contracts (`Product`, `Category`, `Brand`, `CartItem`, `Order`, `ProductReview`, `UserProfile`).
   - Contain pure domain rules (e.g., `filterProducts`, `sortProducts`, `calculateOrderPricing`, `evaluateCoupon`, `clampCartQuantity`, `validateAuthCredentials`).
   - **Constraints:** Zero React/JSX imports, zero `fetch` or `localStorage` access.

2. **Data (`src/data/`)**
   - Pure JSON mock datasets (`products.data.json`, `categories.data.json`, `brands.data.json`, `reviews.data.json`, `districts.data.json`, `faqs.data.json`).
   - Read exclusively by `src/services/`.

3. **Services (`src/services/`)**
   - The **only** layer permitted to read JSON mock files or access `window.localStorage`.
   - `local-storage.service.js` wraps JSON `localStorage` access and executes a documented one-time migration (`migrateLegacyStorageKeys`) copying prior pre-rebrand storage keys into `gamedeals_*` keys without losing persisted carts, themes, or demo orders.
   - `product.service.js` simulates 300–600 ms async latency, supports `AbortSignal` cancellation, and cleanly reads static JSON mock datasets.
   - `auth.service.js` and `order.service.js` persist mock sessions and orders to `localStorage` via `local-storage.service.js`.

4. **Controllers (`src/controllers/`)**
   - Custom React hooks (`useNewArrivalsController`, `useProductListController`, `useProductFilterController`, `useProductDetailController`, `useKeyboardTesterController`, `useMouseTesterController`, `useControllerTesterController`, `useAudioTesterController`, etc.) and Zustand stores (`useCartController`, `useCheckoutController`, `useCompareController`, `useAuthController`, `useSearchController`, `useThemeController`, `useToastController`).
   - Encapsulate browser APIs (`event.code` ANSI-104 focus gating, DPI-aware `<canvas>` pointer trails via `requestAnimationFrame`, Web Gamepad API polling, lazy `AudioContext` + `StereoPannerNode` + `AnalyserNode` cleanup on unmount) while preserving active test progress when switching tabs inside `HardwareTesterPage`.
   - **Constraints:** Zero JSX markup.

5. **Constants (`src/constants/`) & Views (`src/views/`)**
   - Static layout tables (`keyboard-layout.constant.js` for the 104-key ANSI matrix and safe `preventDefault` code allow-list), delivery rules, route paths, and store metadata live in `src/constants/`.
   - Pure presentation views live under `layouts/`, `pages/`, and `components/{common,layout,sections,product,listing,cart,checkout,account,hardware-tester}/`, receiving state/callbacks from Controllers with zero business or storage calculations.

---

## Data Flow Example (New Arrivals)

```text
User clicks Category Pill
  └─> NewArrivalsSection (View) calls selectCategory(slug)
        └─> useNewArrivalsController (Controller) debounces 220ms & aborts previous AbortController
              └─> fetchNewArrivals({ categorySlug, signal }) (Service) waits 300–600ms
                    └─> Returns filtered Product[] or throws Error
              └─> Controller updates loading / error / products state
        └─> View renders ProductGridSkeleton, ErrorRetry, or ProductCard[]
```
