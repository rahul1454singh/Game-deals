/**
 * @file src/views/pages/account-orders.page.jsx
 * @description Order history page (/account/orders) fetching mock orders asynchronously with skeleton loader.
 * @layer View
 * @usedBy AppRoutes.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../constants/route-paths.constant.js';
import { fetchMockOrders } from '../../services/order.service.js';
import { OrdersList } from '../components/account/orders-list.view.jsx';

/**
 * Renders the customer's persisted mock order history.
 * @returns {JSX.Element} Orders page view.
 */
export function AccountOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchMockOrders().then((data) => {
      if (!active) return;
      setOrders(data);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="dt-container py-8 md:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-1.5 border-b border-border pb-5">
          <nav aria-label="Breadcrumb" className="text-xs text-text-muted">
            <Link to={ROUTE_PATHS.ACCOUNT} className="hover:text-text">
              Account
            </Link>
            <span className="mx-2">/</span>
            <span className="text-text">Orders</span>
          </nav>
          <h1 data-scroll-heading className="font-heading text-3xl font-bold text-text">
            Order History
          </h1>
          <p className="text-sm text-text-muted">
            Frontend mock orders stored in your browser localStorage.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4" role="status" aria-label="Loading orders">
            {[1, 2].map((i) => (
              <div key={i} className="dt-card space-y-3 p-5">
                <div className="dt-skeleton h-5 w-40 rounded" />
                <div className="dt-skeleton h-4 w-3/4 rounded" />
                <div className="dt-skeleton h-4 w-1/3 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <OrdersList orders={orders} />
        )}
      </div>
    </div>
  );
}
