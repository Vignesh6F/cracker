import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeIndianRupee,
  Boxes,
  Clock3,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { PageLoader } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import adminService from '../../services/adminService';
import { apiMessage, resolveImage } from '../../services/api';
import { ORDER_STATUS, formatDate, formatINR } from '../../utils/format';

const STAT_CARDS = [
  { key: 'revenue', label: 'Paid revenue', icon: BadgeIndianRupee, tone: 'bg-emerald-50 text-emerald-700', money: true },
  { key: 'totalOrders', label: 'Total orders', icon: ShoppingBag, tone: 'bg-gold-50 text-gold-700' },
  { key: 'pendingOrders', label: 'Awaiting action', icon: Clock3, tone: 'bg-maroon-50 text-maroon-700' },
  { key: 'customerCount', label: 'Customers', icon: Users, tone: 'bg-ink-50 text-ink-700' },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Admin dashboard — Agniya Crackers',
    description: 'Store overview, orders, revenue and inventory.',
  });

  useEffect(() => {
    adminService
      .dashboard()
      .then(setData)
      .catch((apiError) => setError(apiMessage(apiError, 'Could not load the dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading the dashboard…" />;

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
    );
  }

  const stats = data?.stats || {};
  const statusMap = new Map((data?.statusCounts || []).map((row) => [row._id, row.count]));
  const monthly = data?.monthlyRevenue || [];
  const maxRevenue = Math.max(1, ...monthly.map((month) => month.revenue));

  return (
    <div>
      <AdminPageHeader
        eyebrow="Overview"
        title="Store dashboard"
        description="A calm view of orders, revenue and stock. Legal verification and ordering status are managed in Settings."
        action={{ to: '/admin/products/new', label: 'Add product', icon: <Package className="h-3.5 w-3.5" /> }}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map(({ key, label, icon: Icon, tone, money }) => (
          <div key={key} className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className={`grid h-9 w-9 place-items-center rounded-full ${tone}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wide text-ink-300">Live</span>
            </div>
            <p className="mt-3 font-display text-2xl font-semibold tabular-nums text-ink-900">
              {money ? formatINR(stats[key]) : Number(stats[key] || 0).toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg">Recent orders</h2>
              <p className="text-[10px] text-ink-400">Latest activity across the store.</p>
            </div>
            <Link to="/admin/orders" className="link-arrow text-xs">
              All orders <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data?.recentOrders?.length ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-ink-900/10 text-[9px] uppercase tracking-wide text-ink-400">
                    <th className="py-2 pr-3 font-bold">Order</th>
                    <th className="py-2 pr-3 font-bold">Customer</th>
                    <th className="py-2 pr-3 font-bold">Total</th>
                    <th className="py-2 pr-3 font-bold">Status</th>
                    <th className="py-2 font-bold">Placed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.06]">
                  {data.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-cream-50">
                      <td className="py-2.5 pr-3">
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="font-mono text-[10.5px] font-bold text-ink-900 hover:text-maroon-800"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-ink-600">{order.customer?.name}</td>
                      <td className="py-2.5 pr-3 font-semibold tabular-nums text-ink-800">
                        {formatINR(order.total)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-2.5 text-[10px] text-ink-400">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-cream-100 p-4 text-xs text-ink-500">
              No orders yet. Orders placed after verification will appear here.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Order pipeline</h2>
            <div className="mt-3 space-y-2">
              {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map((status) => (
                <div key={status} className="flex items-center gap-2">
                  <span className="w-20 text-[10px] font-semibold text-ink-500">
                    {ORDER_STATUS[status]?.label || status}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-200/70">
                    <div
                      className={`h-full rounded-full ${
                        status === 'cancelled' ? 'bg-rose-400' : 'bg-gold-500'
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          ((statusMap.get(status) || 0) / Math.max(1, stats.totalOrders)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="w-6 text-right text-[10px] font-bold tabular-nums text-ink-700">
                    {statusMap.get(status) || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg">Low stock</h2>
              <Boxes className="h-4 w-4 text-gold-600" />
            </div>
            {data?.lowStock?.length ? (
              <ul className="mt-3 space-y-2">
                {data.lowStock.map((product) => (
                  <li key={product._id} className="flex items-center gap-2.5">
                    <img
                      src={resolveImage(product.images?.[0])}
                      alt=""
                      className="h-9 w-9 rounded-lg bg-cream-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-ink-800">{product.name}</p>
                      <p className="text-[9px] text-ink-400">{formatINR(product.price)}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        product.stock === 0
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-gold-50 text-gold-800'
                      }`}
                    >
                      {product.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-ink-400">No low-stock products.</p>
            )}
            <Link to="/admin/products" className="mt-3 inline-flex text-[10px] font-bold text-maroon-800">
              Manage inventory →
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg">Revenue, last six months</h2>
              <p className="text-[10px] text-ink-400">Paid orders only.</p>
            </div>
            <span className="text-[10px] font-bold text-ink-400">{formatINR(stats.revenue)} total</span>
          </div>
          <div className="mt-5 flex h-40 items-end gap-2 sm:gap-3">
            {monthly.map((month) => (
              <div key={month.key} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-maroon-800 to-gold-500 transition-all"
                    style={{ height: `${Math.max(4, (month.revenue / maxRevenue) * 100)}%` }}
                    title={`${month.label}: ${formatINR(month.revenue)}`}
                  />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wide text-ink-400">
                  {month.label}
                </span>
                <span className="text-[8px] text-ink-300">{month.orders} ord.</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
          <h2 className="text-lg">Top products</h2>
          {data?.topProducts?.length ? (
            <ol className="mt-3 space-y-2.5">
              {data.topProducts.map((product, index) => (
                <li key={product._id} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cream-100 text-[9px] font-bold text-ink-600">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink-800">{product._id}</p>
                    <p className="text-[9px] text-ink-400">
                      {product.quantity} units · {formatINR(product.revenue)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-xs text-ink-400">No sales data yet.</p>
          )}
        </div>
      </div>

      {Number(stats.grossOrderValue || 0) !== Number(stats.revenue || 0) && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[11px] leading-relaxed text-gold-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Gross order value across non-cancelled orders is {formatINR(stats.grossOrderValue)}. Paid revenue
          excludes pending and failed payments.
        </div>
      )}
    </div>
  );
}
