# Reference Analysis: Features & Flows for GAME DEALS

**Reference Site:** `https://www.dopetechnepal.com/` (layout/feature reference only)  
**Screen Recording (`docs/reference-recording/`):** Not present in workspace; live site SSR inspection and verified feature specification were used to confirm all flows, routes, states, and behaviors.  
**Important Boundary:** Only **features, information architecture, and user flows** are adopted from the reference. All branding (`GAME DEALS`, `NEPAL GEAR STORE`, minimal game controller logo), visual design system (dark `#0B0D12` / Plasma Violet `#7C5CFF` / Ember `#FF7A45` / Signal Cyan `#22D3EE` + light `#F7F8FB`), copywriting, and SVG/gradient product visuals are 100% original.

---

## 1. Site-Wide Navigation, Header & Theme

### Desktop Sticky Header
- Left: Brand logo (`GAME DEALS` controller mark + `NEPAL GEAR STORE` badge) linking to `/`.
- Center/Main nav:
  - `Home` (`/`)
  - `All Gear` (`/products`)
  - `Categories` — opens mega-grid dropdown showing primary categories with icons/counts plus a `More (6)` tile/link to overflow categories and `/categories`.
  - `Test Gear` — opens dropdown linking directly to `/hardware-tester?tab=keyboard|mouse|controller|audio` for Keyboard, Mouse, Controller, and Audio tests.
  - `Account` (`/account` or user state when logged in, plus `/account/orders`).
- Right utility controls:
  - Search trigger (`/` keyboard shortcut or click -> Search Modal).
  - Instagram external link.
  - Light/Dark theme toggle (persisted in `localStorage`, defaulting to `prefers-color-scheme`).
  - Cart drawer trigger with live item count badge.

### Mobile Navigation (<= 768px, verified at 390px)
- Top compact bar with hamburger menu trigger, logo, theme toggle, and cart badge.
- Slide-out mobile navigation drawer containing full category/brand links, Test Gear links, and Support links.
- Sticky bottom tab bar with 5 quick-access tabs: `Home`, `Browse`, `Cart`, `Account`, `Search`.

### Global Search Modal
- Triggered via header search button, mobile bottom tab `Search`, or `/` key anywhere outside text inputs.
- Instant client-side filtering across product name, brand, category, and SKU.
- Full keyboard navigation: `Esc` to close, `ArrowUp` / `ArrowDown` to move active highlight, `Enter` to navigate to the selected product detail page.

---

## 2. Home Page Flow (`/`)

Sections appear in this strict vertical sequence:
1. **Hero Section**:
   - Headline `"Build Your Battlestation"`, sub-line `"Genuine gaming gear, delivered across Nepal."`, original SVG/CSS featured mechanical keyboard visual, `"Shop all gear"` CTA (`/products`), and 3 quick-jump anchor pills (`New Arrival`, `Overclocked Offers`, `Top Gear`) that smooth-scroll to their respective sections.
2. **New Arrivals**:
   - Horizontal category filter pills + pagination arrows.
   - Displays skeleton cards during simulated async fetch (300–600 ms).
   - Debounces rapid category tab switches and cancels/ignores stale in-flight requests so fast clicks never render out-of-order results.
   - Error state displays `"Arrivals could not load. Try again"` with a working `Retry` button (testable via simulated service error).
3. **Overclocked Offers**:
   - Promotional banner + discounted product cards showing `oldPrice` struck through and `"Save NPR X"` badge.
   - Empty state: `"Thermal Throttled: we ran out of deals, check back soon"`.
4. **Brand Showcase Grids & Scrolling Marquee**:
   - Featured brand grid (e.g., Ajazz showcase) + continuous infinite marquee (40s linear, pauses on hover, respects `prefers-reduced-motion`) of brand logos with `"Explore all brands"` link to `/brands`.
5. **Top Gear**:
   - Spotlight lifestyle showcase + curated top-rated gear carousel.
6. **Seasonal / Featured Promo Cards**:
   - Festival Deals (e.g., Dashain/Tihar Gaming Upgrade deals) and `"Mouse & Mats"` combo spotlight cards with GAME DEALS original copy.
7. **Bento Feature Grid**:
   - Asymmetric bento cards linking to desk setups, switches/keyboards, headphones, mouse grip guide/mice, Instagram support, Gear Comparison (`/compare`), and Hardware Tester (`/hardware-tester`).
8. **Commitment Banner**:
   - 5 value pillars using GAME DEALS's violet/cyan accent tokens: Genuine products, Fast shipping, 1-year warranty, Tech support, Cash on delivery.
9. **FAQ Accordion**:
   - 4 collapsible items covering: delivery time & Valley vs. Outside Valley rules, Lalitpur store location, accepted payment methods, and genuine products/warranty.
10. **Site Footer**:
    - 4 link columns (`EXPLORE BRANDS`, `HARDWARE`, `SUPPORT`, `INFORMATION`), social links, `"Prices in NPR"`, copyright notice, tagline `"Good gear. GG."`, and `GAME DEALS` brand lockup.

---

## 3. Product Discovery, Listing & Filtering

- **Routes:** `/products`, `/brands/:brand`, `/:category` (supporting all 20 category slugs such as `/keyboard`, `/mouse`, `/monitors`, etc.).
- **Top Controls:** Quick brand pills + `Sort by` dropdown (`Newest`, `Price: low to high`, `Price: high to low`).
- **Filter Sidebar (Desktop) & Slide-Up Filter Sheet (Mobile):**
  - Price range brackets in NPR (`Under 5,000`, `5,000 to 10,000`, `10,000 to 20,000`, `20,000 and above`).
  - Brand checkboxes (with expandable show more/less).
  - Category checkboxes (with expandable show more/less).
  - Availability checkboxes (`In stock`, `Sold out`).
  - `"Clear filters"` action.
- **URL Synchronization:** Active filters, sort option, and search query sync bi-directionally with URL query parameters so links are shareable and browser back/forward works naturally.
- **Loading & Empty States:** Skeleton card grid while fetching; empty state `"No products match these filters. Try another selection."` with quick reset.

---

## 4. Product Detail Page (`/:category/:slug` and `/products/:slug` fallback)

- **Breadcrumb:** `Home / Category / Product Name`.
- **Media Gallery (`image-zoom-gallery.view.jsx`):**
  - Vertical thumbnail strip + main preview with Prev/Next arrows and `"X / N photos"` counter.
  - Desktop: hover-to-zoom magnifier displaying a magnified viewport panel to the right.
  - Mobile: tap-to-zoom modal/toggle behavior.
- **Purchase Panel (`purchase-panel.view.jsx`):**
  - Category badge, stock indicator (`"In stock • 6 left"` or `"Sold out"`), product title, brand link, NPR price (plus struck `oldPrice` if discounted), variant selector pills (color/switch/edition), quantity stepper bounded `[1, stock]`, `"Add to Cart"`, `"Buy Now"` (adds & navigates to `/checkout`), quick links (`Delivery details`, `Warranty`), expandable `"Payment & delivery"` accordion (Inside vs. Outside Valley COD/advance note), and SKU display.
- **Below-the-Fold Sections:**
  - `Features & Details` rich overview + `"Designed for ..."` highlight callout.
  - `Specifications` key-value table (`specs-table.view.jsx`).
  - `Key Features` bullet grid.
  - `Keep Exploring` (same category) and `More to consider` (related accessories) horizontal carousels.
  - `Customer reviews` (`review-list.view.jsx`): average rating summary, star breakdown, and 2–5 mock reviews per product.
- **Cart Feedback:** Clicking `"Add to Cart"` triggers a toast (`"Added to cart"` with `"View Cart"` button) and updates/opens the slide-out cart drawer.

---

## 5. Cart Drawer & Checkout Flow

### Slide-Out Cart Drawer
- Lists cart items (thumbnail, title, variant, unit price, quantity `-`/`+` respecting stock, remove button).
- Displays live subtotal in NPR + `"Delivery calculated at checkout"`.
- Actions: `"CHECKOUT"` (navigates to `/checkout`) and `"Checkout with WhatsApp"` (opens `https://api.whatsapp.com/send?...` with formatted item list, quantities, and subtotal built in `whatsapp-order-message.util.js`).
- Cart state persists in `localStorage`.

### Checkout Page (`/checkout`)
- **Entry Step:** Choice between `"New customer, continue as guest"` and `"Returning customer, log in with Google or email"` (inline login or redirect).
- **Guest Flow (4 structured parts + live Order Summary):**
  1. **Delivery Location:** Radio cards for `Inside Valley` (Kathmandu, Lalitpur, Bhaktapur — fixed `NPR 100`) vs. `Outside Valley` (delivery fee confirmed by store; 10% product advance noted).
  2. **Contact Info:** Email validation + Nepali mobile number validation (`98` or `97` followed by 8 digits, total 10 digits).
  3. **Address Details:** Recipient name, street/landmark, city/municipality, district dropdown (all 77 districts of Nepal), delivery notes, expandable mock coupon code toggle (`HEX10` / mock codes), payment method (`Cash on Delivery`), `"REVIEW ORDER"` button, and `"Enquire on Instagram"` link.
  4. **Order Summary:** Live calculation of subtotal, discount, delivery fee (`NPR 100` or `"TBD by store"`), and total. When `Outside Valley` is selected, `"Checkout with WhatsApp"` becomes active alongside order placement.
- **Order Confirmation:** Generates a mock order ID (e.g., `GD-2026-XXXX`), saves to mock order history (`order.service.js`), clears cart, and renders a printable/clean confirmation summary in both dark and light modes.

---

## 6. Account & Orders (`/account`, `/account/orders`)

- **Split Login Screen (`/account` when signed out):**
  - Left gradient panel: GAME DEALS brand highlights (Genuine Products, 1-Year Warranty, Fast Delivery Across Nepal).
  - Right panel: `"Continue with Google"` (mock OAuth) button + Email/Password form with validation and toggle between `"Sign in"` and `"Create account"`.
- **Authenticated State (`/account` & `/account/orders`):**
  - Displays user profile summary, sign-out button, and link to order history.
  - `/account/orders` displays past and newly placed mock orders from `order.service.js` / `localStorage`.

---

## 7. Hardware Tester (`/hardware-tester`) & Gear Comparison (`/compare`)

### Hardware Tester (`/hardware-tester`)
- **Layout:** Left sidebar tabs on desktop (`Keyboard`, `Mouse`, `Controller`, `Audio`), horizontal scrollable tab bar on mobile.
- **Keyboard Tab:** Interactive ANSI-style on-screen keyboard layout; `keydown` / `keyup` listeners highlight active and tested keys, track last pressed key/code, and support reset.
- **Mouse Tab:** Visual mouse diagram detecting Left, Middle, Right, Back (X1), Forward (X2) clicks, scroll wheel up/down delta counter, and live polling-rate estimate (Hz) calculated from `pointermove` / `mousemove` event intervals.
- **Controller Tab:** Uses `navigator.getGamepads()` via `requestAnimationFrame` to display connected controller name, live button states, triggers, and analog stick X/Y axis visualizers.
- **Audio Tab:** Uses Web Audio API (`AudioContext` + `StereoPannerNode` + `OscillatorNode`) to play Left-only, Right-only, or Center stereo test tones with frequency/volume safety controls.

### Gear Comparison (`/compare`)
- Allows comparing 2 to 3 products **within the same category** (category selector + product slots).
- Side-by-side specification table with `"Only differences"` toggle and visual highlight on better value (e.g., lowest price, highest rating, best key spec where numeric).

---

## 8. Support, Informational & Error Pages

All footer/support routes are implemented with cohesive, original GAME DEALS content:
- `/categories` — Full 20-category visual directory.
- `/brands` — Full A–Z brand directory linking to `/brands/:brand`.
- `/support` — Contact channels (Lalitpur showroom, phone/WhatsApp, email, operating hours).
- `/shipping` — Inside Valley (NPR 100) vs. Outside Valley (3–6 days, 10% advance) policies.
- `/returns` — 24-hour DOA / transit damage exchange eligibility and claim steps.
- `/warranty` — 1-year limited manufacturing defect coverage and exclusions.
- `/payments` — Cash on Delivery, eSewa/Khalti/Fonepay advance details, NPR pricing transparency.
- `/care` — Per-category maintenance guide (keyboards, mice, headsets, monitors, mousepads, switches, controllers).
- `/about` — GAME DEALS story, values, and tool links (Compare, Hardware Tester, Care).
- `/privacy` & `/terms` — Clear store privacy policy and terms of service.
- `*` (404) — Friendly not-found page with quick links back to Home and All Gear.
