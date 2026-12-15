/**
 * @file src/views/pages/account.page.jsx
 * @description Account page (/account) showing the split login/signup experience when signed out, or user dashboard when signed in.
 * @layer View
 * @usedBy AppRoutes.
 */

import { LogOut, Package, ShoppingBag, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../constants/route-paths.constant.js';
import { useAuthController } from '../../controllers/auth.controller.js';
import { useToastController } from '../../controllers/toast.controller.js';
import { LoginForm } from '../components/account/login-form.view.jsx';
import { LoginSplitPanel } from '../components/account/login-split-panel.view.jsx';
import { Badge } from '../components/common/badge.view.jsx';
import { Button } from '../components/common/button.view.jsx';

/**
 * Renders either the split auth view or the signed-in customer account overview.
 * @returns {JSX.Element} Account page view.
 */
export function AccountPage() {
  const user = useAuthController((s) => s.user);
  const signOut = useAuthController((s) => s.signOut);
  const showToast = useToastController((s) => s.showToast);

  if (!user) {
    return (
      <div className="dt-container py-8 md:py-14">
        <div className="grid gap-6 lg:grid-cols-2">
          <LoginSplitPanel />
          <LoginForm />
        </div>
      </div>
    );
  }

  const handleSignOut = () => {
    signOut();
    showToast({ message: 'Signed out', type: 'info' });
  };

  return (
    <div className="dt-container py-10 md:py-14">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="dt-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
              <User className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-2xl font-bold text-text">{user.name}</h1>
                <Badge tone="signal">{user.provider}</Badge>
              </div>
              <p className="text-sm text-text-muted">{user.email}</p>
            </div>
          </div>

          <Button variant="secondary" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link to={ROUTE_PATHS.ACCOUNT_ORDERS} className="dt-card dt-card-interactive p-6">
            <Package className="h-6 w-6 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-heading text-lg font-bold text-text">Your Orders</h2>
            <p className="mt-1 text-sm text-text-muted">
              Inspect past and newly placed mock checkout orders.
            </p>
          </Link>

          <Link to={ROUTE_PATHS.PRODUCTS} className="dt-card dt-card-interactive p-6">
            <ShoppingBag className="h-6 w-6 text-signal-text" aria-hidden="true" />
            <h2 className="mt-4 font-heading text-lg font-bold text-text">Continue Shopping</h2>
            <p className="mt-1 text-sm text-text-muted">
              Explore keyboards, mice, monitors, and studio peripherals.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
