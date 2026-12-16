/**
 * @file src/views/components/admin/admin-session-guard.view.jsx
 * @description Enforces Admin session isolation: logs Admin out automatically when leaving `/admin` in the same tab (via navigation or URL change).
 * @layer View
 * @usedBy MainLayout.
 */

import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTE_PATHS } from '../../../constants/route-paths.constant.js';
import { useAuthController } from '../../../controllers/auth.controller.js';
import { useToastController } from '../../../controllers/toast.controller.js';

function isAdminPath(pathname = '') {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
  return clean === ROUTE_PATHS.ADMIN || clean.startsWith(`${ROUTE_PATHS.ADMIN}/`);
}

/**
 * Headless route guard that clears active Admin credentials when switching away from `/admin`
 * or loading a storefront URL like `http://localhost:5173/` while still carrying a tab admin session.
 * @returns {null} Renders nothing.
 */
export function AdminSessionGuard() {
  const { pathname } = useLocation();
  const user = useAuthController((s) => s.user);
  const signOut = useAuthController((s) => s.signOut);
  const showToast = useToastController((s) => s.showToast);

  const isOnAdmin = isAdminPath(pathname);
  const wasOnAdminRef = useRef(isOnAdmin);

  useEffect(() => {
    const prevWasAdmin = wasOnAdminRef.current;
    wasOnAdminRef.current = isOnAdmin;

    if (user?.role !== 'admin') {
      return;
    }

    const leftAdminViaRoute = prevWasAdmin && !isOnAdmin;
    const loadedStorefrontDirectly = !isOnAdmin && pathname !== ROUTE_PATHS.ACCOUNT;

    if (leftAdminViaRoute || loadedStorefrontDirectly) {
      signOut();
      showToast({
        message: 'Admin session closed automatically upon leaving /admin.',
        type: 'info',
      });
    }
  }, [isOnAdmin, pathname, user?.role, signOut, showToast]);

  return null;
}
