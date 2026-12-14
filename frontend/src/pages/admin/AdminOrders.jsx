import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search, ShoppingBag } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import { RowSkeleton } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import orderService from '../../services/orderService';
import { apiMessage } from '../../services/api';
import { cx, formatDateTime, formatINR, paymentMethodLabel } from '../../utils/format';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'placed', label: 'Placed' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [statusCounts, setStatusCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Orders — Agniya admin',
    description: 'Review orders, update statuses and manage payment states.',
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    orderService
      .adminList({ page, limit: 12, ...(status ? { status } : {}), ...(q ? { q } : {}) })
      .then((data) => {
        if (cancelled) return;
        setOrders(data.orders || []);
        setPagination(data.pagination || { page: 1, pages: 0, total: 0 });
        setStatusCounts(data.statusCounts || []);
      })
      .catch((apiError) => {
        if (!cancelled) setError(apiMessage(apiError, 'Could not load orders.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, status, q]);

  const countFor = (value) =>
    value ? statusCounts.find((row) => row._id === value)?.count || 0 : pagination.total || 0;

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQ(searchTerm.trim());
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Operations"
        title="Orders"
        description="Everything that needs attention, from newly placed orders to deliveries. Open an order to update status, payment or cancellation."
        action={{ to: '/admin/products', label: 'Manage products', icon: <ShoppingBag className="h-3.5 w-3.5" /> }}
      />

      <div className="mb-4 flex flex-col gap-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form onSubmit={submitSearch} className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search order number, name, email, phone…"
              aria-label="Search orders"
              className="input h-10 pl-10 text-xs"
            />
          </form>
          <p className="text-[10px] text-ink-400 sm:ml-auto">
            {pagination.total} orders · page {pagination.page} of {Math.max(1, pagination.pages)}
          </p>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value || 'all'}
              type="button"
              onClick={() => {
                setStatus(filter.value);
                setPage(1);
              }}
              className={cx(
                'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold transition',
                status === filter.value
                  ? 'border-maroon-800 bg-maroon-800 text-cream-50'
                  : 'border-ink-900/10 bg-white text-ink-500 hover:border-gold-400'
              )}
            >
              {filter.label}
              <span
                className={cx(
                  'rounded-full px-1.5 py-0.5 text-[8px]',
                  status === filter.value ? 'bg-white/15 text-cream-100' : 'bg-cream-100 text-ink-400'
                )}
              >
                {countFor(filter.value)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
        {loading ? (
          <div className="p-4">
            <RowSkeleton count={6} />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={ShoppingBag}
              title="No orders match"
              description={
                status || q
                  ? 'Try a different status or search term.'
                  : 'Orders placed after checkout is enabled will appear here.'
              }
              action={
                status || q ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('');
                      setQ('');
                      setSearchTerm('');
                      setPage(1);
                    }}
                    className="btn-dark btn-sm"
                  >
                    Clear filters
                  </button>
                ) : null
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-ink-900/10 bg-cream-50 text-[9px] uppercase tracking-wide text-ink-400">
                    <th className="px-4 py-2.5 font-bold">Order</th>
                    <th className="px-3 py-2.5 font-bold">Customer</th>
                    <th className="px-3 py-2.5 font-bold">Total</th>
                    <th className="px-3 py-2.5 font-bold">Payment</th>
                    <th className="px-3 py-2.5 font-bold">Status</th>
                    <th className="px-3 py-2.5 font-bold">Placed</th>
                    <th className="px-4 py-2.5 text-right font-bold">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.06]">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-cream-50/70">
                      <td className="px-4 py-2.5">
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="font-mono text-[10.5px] font-bold text-ink-900 hover:text-maroon-800"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-[9px] text-ink-400">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[11px] font-semibold text-ink-800">{order.customer?.name}</p>
                        <p className="text-[9px] text-ink-400">{order.customer?.phone}</p>
                        <p className="text-[9px] text-ink-400">{order.customer?.email}</p>
                      </td>
                      <td className="px-3 py-2.5 font-semibold tabular-nums text-ink-800">
                        {formatINR(order.total)}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[10px] text-ink-600">{paymentMethodLabel(order.payment?.method)}</p>
                        <PaymentStatusBadge status={order.payment?.status} className="mt-1" />
                      </td>
                      <td className="px-3 py-2.5">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-3 py-2.5 text-[9.5px] text-ink-400">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="inline-grid h-8 w-8 place-items-center rounded-full text-ink-400 transition hover:bg-cream-100 hover:text-ink-900"
                          aria-label={`Open order ${order.orderNumber}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink-900/[0.06] md:hidden">
              {orders.map((order) => (
                <Link key={order._id} to={`/admin/orders/${order._id}`} className="block p-4 hover:bg-cream-50">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] font-bold text-ink-900">{order.orderNumber}</p>
                      <p className="mt-0.5 text-[10px] text-ink-500">
                        {order.customer?.name} · {formatINR(order.total)}
                      </p>
                      <p className="text-[9px] text-ink-400">{formatDateTime(order.createdAt)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.payment?.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      {pagination.pages > 1 && (
        <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
      )}
    </div>
  );
}
