import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, Phone, ReceiptText, UserRound } from 'lucide-react';
import { PageLoader } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';
import usePageMeta from '../../hooks/usePageMeta';
import adminService from '../../services/adminService';
import { apiMessage } from '../../services/api';
import { formatDate, formatDateTime, formatINR } from '../../utils/format';

export default function AdminCustomerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Customer detail — Agniya admin',
    description: 'Customer profile, saved addresses and order history.',
  });

  useEffect(() => {
    adminService
      .customer(id)
      .then(setData)
      .catch((apiError) => setError(apiMessage(apiError, 'Could not load this customer.')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader label="Loading customer…" />;

  if (error || !data?.customer) {
    return (
      <EmptyState
        icon={UserRound}
        title="Customer unavailable"
        description={error || 'This customer account could not be found.'}
        action={
          <Link to="/admin/customers" className="btn-dark btn-sm">
            Back to customers
          </Link>
        }
      />
    );
  }

  const { customer, orders } = data;
  const activeOrders = orders.filter((order) => order.status !== 'cancelled');
  const totalSpent = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const initial = customer.name?.charAt(0)?.toUpperCase() || 'C';

  return (
    <div>
      <Link
        to="/admin/customers"
        className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-ink-500 hover:text-maroon-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to customers
      </Link>

      <div className="mt-3 mb-5 flex flex-wrap items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-maroon-800 text-sm font-extrabold text-cream-50">
          {initial}
        </span>
        <div>
          <h1 className="text-xl sm:text-2xl">{customer.name}</h1>
          <p className="mt-0.5 text-[11px] text-ink-400">
            Customer since {formatDate(customer.createdAt)} · {orders.length} orders
          </p>
        </div>
        <span className="ml-auto rounded-full border border-cream-200 bg-cream-100 px-3 py-1 text-[9px] font-bold uppercase tracking-wide text-ink-500">
          {customer.isActive === false ? 'Disabled' : 'Active'}
        </span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Orders', value: orders.length },
              { label: 'Active orders', value: activeOrders.length },
              { label: 'Total spent', value: formatINR(totalSpent) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
                <p className="font-display text-xl font-semibold tabular-nums text-ink-900">{stat.value}</p>
                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-wide text-ink-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-ink-900/10 bg-cream-50 px-4 py-2.5">
              <p className="text-xs font-bold text-ink-900">Order history</p>
              <span className="text-[9px] uppercase tracking-wide text-ink-400">Latest 50</span>
            </div>
            {orders.length === 0 ? (
              <p className="p-4 text-xs text-ink-400">This customer has not placed an order yet.</p>
            ) : (
              <div className="divide-y divide-ink-900/[0.06]">
                {orders.map((order) => (
                  <Link
                    key={order._id}
                    to={`/admin/orders/${order._id}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 transition hover:bg-cream-50"
                  >
                    <div>
                      <p className="font-mono text-[10.5px] font-bold text-ink-900">{order.orderNumber}</p>
                      <p className="mt-0.5 text-[9.5px] text-ink-400">
                        {formatDateTime(order.createdAt)} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.payment?.status} />
                      <span className="text-[11px] font-extrabold tabular-nums text-ink-900">
                        {formatINR(order.total)}
                      </span>
                      <ReceiptText className="h-3.5 w-3.5 text-ink-300" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-400">
              <UserRound className="h-3.5 w-3.5 text-gold-600" /> Contact
            </p>
            <div className="mt-3 space-y-2 text-[11px] text-ink-600">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-ink-400" />
                <a href={`mailto:${customer.email}`} className="break-all hover:text-maroon-800">
                  {customer.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-ink-400" />
                {customer.phone || 'No phone number'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-400">
              <MapPin className="h-3.5 w-3.5 text-gold-600" /> Saved addresses
            </p>
            {customer.addresses?.length ? (
              <ul className="mt-3 space-y-3">
                {customer.addresses.map((address) => (
                  <li key={address._id} className="rounded-xl bg-cream-50 p-3 text-[10.5px] leading-relaxed text-ink-600">
                    <p className="flex items-center gap-1.5 font-bold text-ink-800">
                      {address.label}
                      {address.isDefault && (
                        <span className="rounded-full bg-gold-100 px-1.5 py-0.5 text-[8px] font-bold uppercase text-gold-800">
                          Default
                        </span>
                      )}
                    </p>
                    <p className="mt-1">
                      {address.fullName}
                      <br />
                      {address.line1}
                      {address.line2 ? `, ${address.line2}` : ''}
                      <br />
                      {address.city}, {address.state} — {address.pincode}
                      <br />
                      {address.phone}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[10.5px] text-ink-400">No saved addresses.</p>
            )}
          </div>

          <div className="rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900">
            <p className="font-bold uppercase tracking-wide">Customer data</p>
            <p className="mt-1.5 text-gold-800/90">
              Use customer details only to fulfil and support orders. Do not export or share this data
              outside operational needs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
