/**
 * @file src/views/components/layout/mobile-tab-bar.view.jsx
 * @description Fixed mobile bottom navigation bar (Home, Browse, Cart, Account, Search) for <=768px viewports.
 * @layer View
 * @usedBy MainLayout.
 */

import { Grid, Home, Search, ShoppingBag, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { FEATURE_FLAGS } from '../../../constants/app-config.constant.js';
import { ROUTE_PATHS } from '../../../constants/route-paths.constant.js';
import { useCartBadgePing, useCartController } from '../../../controllers/cart.controller.js';
import { useSearchController } from '../../../controllers/search.controller.js';

/**
 * Renders the sticky 5-button mobile bottom tab bar.
 * @returns {JSX.Element} Mobile navigation footer bar.
 */
export function MobileTabBar() {
  const items = useCartController((s) => s.items);
  const openDrawer = useCartController((s) => s.openDrawer);
  const openSearch = useSearchController((s) => s.openSearch);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const { isPinging: isCartBadgePinging, stopPing: stopCartBadgePing } =
    useCartBadgePing(itemCount);

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-surface md:hidden"
    >
      <div
        className={`grid ${
          FEATURE_FLAGS.ENABLE_STOREFRONT_ACCOUNT ? 'grid-cols-5' : 'grid-cols-4'
        }`}
      >
        <NavLink
          to={ROUTE_PATHS.HOME}
          end
          className={({ isActive }) =>
            `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              isActive ? 'text-primary' : 'text-text-muted'
            }`
          }
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to={ROUTE_PATHS.PRODUCTS}
          className={({ isActive }) =>
            `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              isActive ? 'text-primary' : 'text-text-muted'
            }`
          }
        >
          <Grid className="h-5 w-5" aria-hidden="true" />
          <span>Browse</span>
        </NavLink>

        <button
          type="button"
          data-cart-target="mobile"
          onClick={openDrawer}
          className="relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-text-muted hover:text-text"
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {itemCount > 0 && (
              <span
                onAnimationEnd={stopCartBadgePing}
                className={`absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center overflow-hidden rounded-pill bg-primary px-1 font-mono text-[10px] font-bold text-white ${
                  isCartBadgePinging ? 'dt-badge-ping' : ''
                }`}
              >
                <span key={itemCount} className="dt-number-roll">
                  {itemCount}
                </span>
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>

        {FEATURE_FLAGS.ENABLE_STOREFRONT_ACCOUNT && (
          <NavLink
            to={ROUTE_PATHS.ACCOUNT}
            className={({ isActive }) =>
              `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                isActive ? 'text-primary' : 'text-text-muted'
              }`
            }
          >
            <User className="h-5 w-5" aria-hidden="true" />
            <span>Account</span>
          </NavLink>
        )}

        <button
          type="button"
          onClick={openSearch}
          className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-text-muted hover:text-text"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          <span>Search</span>
        </button>
      </div>
    </nav>
  );
}
