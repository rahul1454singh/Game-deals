/**
 * @file src/views/pages/not-found.page.jsx
 * @description Friendly 404 page for unmatched routes with quick navigation back to Home and All Gear.
 * @layer View
 * @usedBy AppRoutes (`*`).
 */

import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../constants/route-paths.constant.js';
import { Button } from '../components/common/button.view.jsx';
import { GameDealsLogo } from '../components/common/gamedeals-logo.view.jsx';

/**
 * Renders the 404 Not Found error page.
 * @returns {JSX.Element} 404 view.
 */
export function NotFoundPage() {
  return (
    <div className="dt-container py-20 text-center">
      <div className="mx-auto max-w-lg space-y-5">
        <div className="flex justify-center">
          <GameDealsLogo variant="full" size="md" />
        </div>
        <p className="font-mono text-5xl font-bold text-primary">404</p>
        <h1 className="font-heading text-3xl font-bold text-text">Page Not Found</h1>
        <p className="text-sm text-text-muted">
          Looks like this setup cable got unplugged. Return home or browse our full gear catalog.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to={ROUTE_PATHS.HOME}>
            <Button>Back to Home</Button>
          </Link>
          <Link to={ROUTE_PATHS.PRODUCTS}>
            <Button variant="secondary">Browse All Gear</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
