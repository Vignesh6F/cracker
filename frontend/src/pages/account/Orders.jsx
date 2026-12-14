import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Package, ReceiptText } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';
import { RowSkeleton } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import orderService from '../../services/orderService';
import { apiMessage, resolveImage } from '../../services/api';
import { cx, formatDate, formatINR } from '../../utils/format';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'placed', label: 'Placed' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function Orders() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'My orders — Agniya Crackers',
    description: 'View your Agniya order history, statuses, payments and delivery details.',
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    orderService
      .mine({ page, limit: 8, ...(status ? { status } : {}) })
      .then((data) => {
        if (cancelled) return;
        setOrders(data.orders || []);
        setPagination(data.pagination || { page: 1, pages: 0, total: 0 });
      })
      .catch((apiError) => {
        if (!cancelled) setError(apiMessage(apiError, 'Could not load your orders.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, status]);

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl">Order history</h2>
          <p className="mt-1 text-xs text-ink-500">
            Track progress, review payment status and cancel before packing.
          </p>
        </div>
        <Link to="/track-order" className="link-arrow text-xs">
          Track without signing in <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {FILTERS.map((filter) => (
          <button
            key={filter.value || 'all'}
            type="button"
            onClick={() => changeStatus(filter.value)}
            className={cx(
              'shrink-0 rounded-full border px-3 py-1.5 text-[10.5px] font-bold transition',
              status === filter.value
                ? 'border-maroon-800 bg-maroon-800 text-cream-50'
                : 'border-ink-900/10 bg-white text-ink-500 hover:border-gold-400'
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {loading ? (
          <RowSkeleton count={4} />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title={status ? 'No orders with this status' : 'No orders yet'}
            description={
              status
                ? 'Try a different status filter, or view all orders.'
                : 'When you place a festive order, it will appear here with live status updates.'
            }
            action={
              status ? (
                <button type="button" onClick={() => changeStatus('')} className="btn-dark btn-sm">
                  View all orders
                </button>
              ) : (
                <Link to="/catalogue" className="btn-gold btn-sm">
                  Start shopping <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )
            }
          />
        ) : (
          orders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-900/[0.06] bg-cream-50 px-4 py-2.5 sm:px-5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px]">
                    <span className="font-mono font-bold text-ink-900">{order.orderNumber}</span>
                    <span className="text-ink-400">{formatDate(order.createdAt)}</span>
                    <span className="text-ink-400">{itemCount} items</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.payment?.status} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:px-5">
                  <div className="flex -space-x-3">
                    {order.items.slice(0, 4).map((item, index) => (
                      <span
                        key={`${item.product}-${index}`}
                        className="h-12 w-12 overflow-hidden rounded-xl border-2 border-white bg-cream-100"
                      >
                        <img
                          src={resolveImage(item.image)}
                          alt={item.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </span>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink-900">
                      {order.items[0]?.name}
                      {order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                    </p>
                    <p className="mt-0.5 text-[10px] text-ink-400">
                      Delivering to {order.address.city}, {order.address.state} — {order.address.pincode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-semibold tabular-nums text-ink-900">
                      {formatINR(order.total)}
                    </p>
                    <p className="text-[9px] uppercase tracking-wide text-ink-400">
                      {order.payment?.method?.toUpperCase()}
                    </p>
                  </div>
                  <Link
                    to={`/account/orders/${order._id}`}
                    className="btn-outline btn-sm shrink-0"
                  >
                    <ReceiptText className="h-3.5 w-3.5" /> View
                  </Link>
                </div>
              </article>
            );
          })
        )}
      </div>

      {pagination.pages > 1 && (
        <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
      )}
    </div>
  );
}
