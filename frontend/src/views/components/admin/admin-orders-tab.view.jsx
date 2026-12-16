/**
 * @file src/views/components/admin/admin-orders-tab.view.jsx
 * @description Admin Orders & Customers inspector allowing filtering by specific person, inspecting full customer & item details, and updating order/payment statuses.
 * @layer View
 * @usedBy AdminPage.
 */

import {
  CreditCard,
  Gamepad2,
  Gift,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useToastController } from '../../../controllers/toast.controller.js';
import { updateAdminOrderStatus } from '../../../services/admin.service.js';
import { formatPrice } from '../../../utils/format-price.util.js';
import { Badge } from '../common/badge.view.jsx';
import { Button } from '../common/button.view.jsx';

const ORDER_STATUS_OPTIONS = [
  'Confirmed (Preparing Dispatch)',
  'Pending 10% Advance Verification',
  'Processing',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUS_OPTIONS = [
  'cod_due',
  'setup_pending',
  'advance_pending',
  'paid',
  'failed',
  'refunded',
];

/**
 * Extracts all won Spin & Win Game prizes associated with an order (both explicit `spinPrizes` and free-gift items).
 * @param {object} order - Order record.
 * @returns {Array<{ id: string, title: string, valueNpr: number, claimCode: string }>} Normalized won prizes list.
 */
function extractOrderSpinPrizes(order) {
  if (!order) return [];
  const explicit = Array.isArray(order.spinPrizes) ? order.spinPrizes : [];
  if (explicit.length > 0) {
    return explicit.map((p, idx) => ({
      id: p.id || `spin-${idx}`,
      title: p.title || p.name || 'Spin Prize',
      valueNpr: Math.max(0, Number(p.valueNpr ?? p.oldPrice) || 0),
      claimCode: p.claimCode || 'SPIN WIN',
    }));
  }

  return (order.items || [])
    .filter((item) => item?.isFreeGift || item?.wonFromSpin)
    .map((item, idx) => ({
      id: item.key || item.productId || `spin-item-${idx}`,
      title: item.name || 'Spin Game Prize',
      valueNpr: Math.max(0, Number(item.oldPrice) || 0),
      claimCode: item.claimCode || item.variantLabel || 'SPIN WIN',
    }));
}

/**
 * Renders the Orders & Specific Customer Order Inspection panel for Admin.
 * @param {{
 *   orders: Array<object>,
 *   customers: Array<object>,
 *   onRefresh: () => Promise<void>
 * }} props - Props.
 * @returns {JSX.Element} Orders & Customers admin tab.
 */
export function AdminOrdersTab({ orders = [], customers = [], onRefresh }) {
  const [viewMode, setViewMode] = useState('orders');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCustomerEmail, setSelectedCustomerEmail] = useState('');
  const [selectedOrderNumber, setSelectedOrderNumber] = useState(orders[0]?.orderNumber || '');
  const [savingOrder, setSavingOrder] = useState(false);
  const showToast = useToastController((s) => s.showToast);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (selectedCustomerEmail && order.email?.toLowerCase() !== selectedCustomerEmail) {
        return false;
      }
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber?.toLowerCase().includes(q) ||
        order.email?.toLowerCase().includes(q) ||
        order.phone?.toLowerCase().includes(q) ||
        order.address?.recipientName?.toLowerCase().includes(q) ||
        order.address?.district?.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, selectedCustomerEmail]);

  const activeOrder =
    filteredOrders.find((o) => o.orderNumber === selectedOrderNumber) || filteredOrders[0] || null;

  const handleInspectCustomerOrders = (customer) => {
    setSelectedCustomerEmail(customer.email?.toLowerCase() || '');
    setSelectedOrderNumber(customer.latestOrderNumber || '');
    setViewMode('orders');
  };

  const handleStatusUpdate = async (orderNumber, nextStatus, nextPaymentStatus) => {
    setSavingOrder(true);
    try {
      await updateAdminOrderStatus(orderNumber, {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
      });
      showToast({ message: `Updated order ${orderNumber}`, type: 'success' });
      await onRefresh();
    } catch (err) {
      showToast({ message: err.message || 'Could not update order.', type: 'error' });
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Switcher & Search */}
      <div
        data-admin-tour="admin-orders-toolbar"
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={viewMode === 'orders' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('orders')}
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            All Orders ({orders.length})
          </Button>
          <Button
            variant={viewMode === 'customers' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('customers')}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            By Specific Person ({customers.length})
          </Button>

          {selectedCustomerEmail && (
            <button
              type="button"
              onClick={() => setSelectedCustomerEmail('')}
              className="rounded-pill border border-signal/50 bg-signal/15 px-3 py-1.5 text-xs font-semibold text-signal-text hover:bg-signal/25"
            >
              Customer: {selectedCustomerEmail} ✕
            </button>
          )}
        </div>

        {viewMode === 'orders' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, phone, email, order #..."
                aria-label="Search orders and customers"
                className="min-h-[40px] w-full rounded-control border border-border bg-surface-2 pl-9 pr-3 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by order status"
              className="min-h-[40px] rounded-control border border-border bg-surface-2 px-3 text-xs font-medium text-text"
            >
              <option value="all">All Statuses</option>
              {ORDER_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Customers Directory View */}
      {viewMode === 'customers' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <article key={customer.key} className="dt-card flex flex-col justify-between gap-4 p-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-text">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="truncate font-heading text-base font-bold text-text">
                        {customer.recipientName}
                      </h4>
                      <p className="truncate text-xs text-text-muted">{customer.email}</p>
                    </div>
                  </div>
                  <Badge tone="signal">{customer.orderCount} orders</Badge>
                </div>

                <div className="space-y-1 text-xs text-text-muted">
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-signal-text" aria-hidden="true" />
                    +977 {customer.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
                    {customer.street}, {customer.city}, {customer.district}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                <div className="space-y-0.5">
                  <span className="block font-mono text-xs font-bold text-text">
                    Spent: {formatPrice(customer.totalSpent)}
                  </span>
                  {(customer.spinPrizesCount > 0 || customer.freeGamesCount > 0) && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent-text">
                      <Trophy className="h-3 w-3" aria-hidden="true" />
                      {customer.spinPrizesCount || 0} Spin Win · {customer.freeGamesCount || 0} Free
                      Games
                    </span>
                  )}
                </div>
                <Button size="sm" onClick={() => handleInspectCustomerOrders(customer)}>
                  View Customer Orders
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Split Orders List + Specific Order & Customer Details */
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {filteredOrders.length === 0 ? (
              <div className="dt-card p-8 text-center text-sm text-text-muted">
                No matching orders found.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const isSelected = activeOrder?.orderNumber === order.orderNumber;
                const spinWonCount = extractOrderSpinPrizes(order).length;
                const freeGamesCount = Array.isArray(order.freeGames) ? order.freeGames.length : 0;
                return (
                  <button
                    key={order.orderNumber}
                    type="button"
                    onClick={() => setSelectedOrderNumber(order.orderNumber)}
                    className={`dt-card w-full space-y-2 p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-sm'
                        : 'hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-signal-text">
                        {order.orderNumber}
                      </span>
                      <Badge
                        tone={
                          order.status?.includes('Delivered')
                            ? 'success'
                            : order.status?.includes('Cancelled')
                              ? 'danger'
                              : 'primary'
                        }
                      >
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text">
                        {order.address?.recipientName || 'Customer'}
                      </span>
                      <span className="font-mono font-bold text-text">
                        {formatPrice(order.pricing?.total || 0)}
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-text-muted">
                      {order.email} · +977 {order.phone} · {order.address?.district}
                    </p>
                    {(spinWonCount > 0 || freeGamesCount > 0) && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {spinWonCount > 0 && (
                          <Badge tone="accent">
                            <Trophy className="h-3 w-3" aria-hidden="true" />
                            {spinWonCount} Spin Game Win{spinWonCount > 1 ? 's' : ''}
                          </Badge>
                        )}
                        {freeGamesCount > 0 && (
                          <Badge tone="success">
                            <Gamepad2 className="h-3 w-3" aria-hidden="true" />
                            {freeGamesCount} Free Game{freeGamesCount > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7">
            {activeOrder ? (
              <div className="dt-card space-y-5 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="font-mono text-lg font-bold text-signal-text">
                      {activeOrder.orderNumber}
                    </p>
                    <p className="text-xs text-text-muted">
                      Placed {new Date(activeOrder.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Update order status"
                      disabled={savingOrder}
                      value={activeOrder.status}
                      onChange={(e) =>
                        handleStatusUpdate(
                          activeOrder.orderNumber,
                          e.target.value,
                          activeOrder.payment?.status
                        )
                      }
                      className="min-h-[38px] rounded-control border border-border bg-surface-2 px-2.5 text-xs font-semibold text-text"
                    >
                      {ORDER_STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Specific Customer Details */}
                <div className="grid gap-3 rounded-card border border-border bg-surface-2/40 p-4 text-xs sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-primary-text">
                      Customer Contact
                    </p>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-text">
                      <User className="h-4 w-4 text-primary-text" aria-hidden="true" />
                      {activeOrder.address?.recipientName}
                    </p>
                    <p className="flex items-center gap-1.5 text-text-muted">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeOrder.email}
                    </p>
                    <p className="flex items-center gap-1.5 font-mono text-text-muted">
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      +977 {activeOrder.phone}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-bold uppercase tracking-wider text-signal-text">
                      Delivery Destination
                    </p>
                    <p className="flex items-start gap-1.5 text-text">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {activeOrder.address?.street}, {activeOrder.address?.city},{' '}
                        {activeOrder.address?.district} ({activeOrder.deliveryZone})
                      </span>
                    </p>
                    {activeOrder.address?.notes && (
                      <p className="rounded bg-surface px-2 py-1 text-[11px] text-text-muted">
                        Note: {activeOrder.address.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Ordered Products, Spin Game Won Items & Free Games */}
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Ordered Gear &amp; Game Achievements
                  </p>
                  <ul className="space-y-2 text-sm">
                    {activeOrder.items
                      ?.filter((item) => !item?.isFreeGift && !item?.wonFromSpin)
                      .map((item) => (
                        <li
                          key={item.key}
                          className="flex items-center justify-between gap-2 rounded-control border border-border/70 bg-surface-2/40 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-text">{item.name}</p>
                            <p className="text-xs text-text-muted">
                              {item.variantLabel} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-xs font-semibold text-text">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}

                    {extractOrderSpinPrizes(activeOrder).map((prize) => (
                      <li
                        key={prize.id}
                        className="flex items-center justify-between gap-2 rounded-control border border-accent/45 bg-accent/10 px-3 py-2"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2 text-xs text-text">
                          <Trophy
                            className="h-4 w-4 shrink-0 text-accent-text"
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <strong className="block truncate">{prize.title}</strong>
                            <span className="font-mono text-[11px] text-accent-text">
                              Won via Spin Game · {prize.claimCode}
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold text-accent-text">
                          WON FREE
                        </span>
                      </li>
                    ))}

                    {Array.isArray(activeOrder.freeGames) &&
                      activeOrder.freeGames.map((game) => (
                        <li
                          key={game.id}
                          className="flex items-center justify-between gap-2 rounded-control border border-success/35 bg-success/5 px-3 py-2"
                        >
                          <span className="inline-flex items-center gap-2 text-xs text-text">
                            <Gift className="h-3.5 w-3.5 text-success-text" aria-hidden="true" />
                            <span>
                              {game.title} ({game.platform})
                            </span>
                          </span>
                          <span className="font-mono text-xs font-bold text-success-text">
                            FREE (Worth {formatPrice(game.regularPrice)})
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>

                {/* Payment Setup & Totals */}
                <div className="space-y-3 border-t border-border pt-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-surface-2/50 p-3">
                    <div className="space-y-0.5">
                      <p className="inline-flex items-center gap-1.5 font-semibold text-text">
                        <CreditCard className="h-4 w-4 text-primary-text" aria-hidden="true" />
                        Payment: {activeOrder.paymentMethod}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {activeOrder.payment?.note || 'Payment setup ready.'}
                      </p>
                    </div>
                    <select
                      aria-label="Update payment status"
                      disabled={savingOrder}
                      value={activeOrder.payment?.status || 'cod_due'}
                      onChange={(e) =>
                        handleStatusUpdate(
                          activeOrder.orderNumber,
                          activeOrder.status,
                          e.target.value
                        )
                      }
                      className="min-h-[34px] rounded-control border border-border bg-surface px-2.5 font-mono text-xs text-text"
                    >
                      {PAYMENT_STATUS_OPTIONS.map((pStatus) => (
                        <option key={pStatus} value={pStatus}>
                          {pStatus}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-text">
                    <span>
                      Subtotal {formatPrice(activeOrder.pricing?.subtotal || 0)} · Discount{' '}
                      {formatPrice(activeOrder.pricing?.discount || 0)}
                    </span>
                    <span className="font-mono text-lg text-signal-text">
                      Total: {formatPrice(activeOrder.pricing?.total || 0)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="dt-card p-10 text-center text-sm text-text-muted">
                Select an order on the left to inspect customer &amp; item details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
