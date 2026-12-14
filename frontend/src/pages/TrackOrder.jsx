import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Loader2, PackageSearch, Search, ShieldAlert, Truck } from 'lucide-react';
import PageHero from '../components/PageHero';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import usePageMeta from '../hooks/usePageMeta';
import orderService from '../services/orderService';
import { apiMessage } from '../services/api';
import {
  ORDER_STATUS,
  ORDER_STEPS,
  formatDate,
  formatDateTime,
  formatINR,
  paymentMethodLabel,
} from '../utils/format';

export default function TrackOrder() {
  const [form, setForm] = useState({ orderNumber: '', contact: '' });
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Track your order — Agniya Crackers',
    description: 'Track an Agniya order using the order number and the email or mobile number used at checkout.',
  });

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const data = await orderService.track({
        orderNumber: form.orderNumber.trim().toUpperCase(),
        contact: form.contact.trim(),
      });
      setOrder(data.order);
    } catch (apiError) {
      setError(apiMessage(apiError, 'We could not find an order matching those details.'));
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = order ? ORDER_STEPS.indexOf(order.status) : -1;

  return (
    <>
      <PageHero
        eyebrow="Order tracking"
        title="Where is my celebration?"
        description="Enter your order number and the email or mobile number used at checkout to see the latest status."
        crumbs={[{ label: 'Track order' }]}
      />

      <section className="container-x py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
            <h2 className="text-lg">Track an order</h2>
            <p className="mt-1 text-[11px] text-ink-400">
              Tracking is available without signing in. Sign in to see full order details.
            </p>

            <form onSubmit={submit} className="mt-4 space-y-3.5">
              <div>
                <label className="label" htmlFor="track-number">
                  Order number
                </label>
                <input
                  id="track-number"
                  className="input font-mono uppercase"
                  value={form.orderNumber}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, orderNumber: event.target.value.toUpperCase() }))
                  }
                  required
                  placeholder="e.g. AGN-2026-0001"
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="label" htmlFor="track-contact">
                  Email or mobile number
                </label>
                <input
                  id="track-contact"
                  className="input"
                  value={form.contact}
                  onChange={(event) => setForm((current) => ({ ...current, contact: event.target.value }))}
                  required
                  placeholder="Email used at checkout or 10-digit mobile"
                  autoComplete="email"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] leading-relaxed text-rose-700">
                  {error}
                </p>
              )}

              <button type="submit" className="btn-dark w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                Find my order
              </button>
            </form>

            <p className="mt-4 border-t border-ink-900/10 pt-3 text-[10px] leading-relaxed text-ink-400">
              For privacy, only a limited status summary is shown publicly. Full details, invoices and
              cancellation options are in your account.
            </p>
          </div>

          <div>
            {!order ? (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-ink-900/15 bg-cream-100/50 p-8 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-full border border-gold-500/30 bg-white text-gold-600 shadow-card">
                  <PackageSearch className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-xl">Your order status will appear here</h3>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink-500">
                  Order numbers are shown on your confirmation page and in account order history. If you
                  cannot find them, contact the store with the email used at checkout.
                </p>
                <Link to="/account/orders" className="btn-outline btn-sm mt-5">
                  View my orders
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-ink-900">{order.orderNumber}</p>
                    <p className="mt-1 text-[11px] text-ink-400">
                      Placed {formatDate(order.createdAt)} · {order.itemCount} items · {formatINR(order.total)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.payment?.status} />
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-cream-100/70 p-3.5">
                  <p className="text-xs font-bold text-ink-900">
                    {ORDER_STATUS[order.status]?.label || order.status}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-500">
                    {ORDER_STATUS[order.status]?.description}
                  </p>
                </div>

                {order.status !== 'cancelled' && (
                  <ol className="mt-5 space-y-3">
                    {ORDER_STEPS.map((step, index) => {
                      const done = index <= stepIndex;
                      const current = index === stepIndex;
                      return (
                        <li key={step} className="flex gap-3">
                          <span
                            className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[9px] font-bold ${
                              done
                                ? 'border-maroon-800 bg-maroon-800 text-cream-50'
                                : 'border-ink-200 bg-cream-100 text-ink-400'
                            } ${current ? 'ring-2 ring-gold-400 ring-offset-1' : ''}`}
                          >
                            {done ? <Check className="h-3 w-3" /> : index + 1}
                          </span>
                          <div>
                            <p className={`text-[11px] font-bold ${done ? 'text-ink-900' : 'text-ink-400'}`}>
                              {ORDER_STATUS[step]?.label || step}
                            </p>
                            <p className="text-[10px] text-ink-400">
                              {ORDER_STATUS[step]?.description}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                <div className="mt-5 grid gap-3 border-t border-ink-900/10 pt-4 sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                        Destination
                      </p>
                      <p className="text-xs font-semibold text-ink-800">
                        {order.destination.city}, {order.destination.state}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                        Payment
                      </p>
                      <p className="text-xs font-semibold text-ink-800">
                        {paymentMethodLabel(order.payment.method)} · {order.payment.status}
                      </p>
                    </div>
                  </div>
                </div>

                {order.statusHistory?.length > 0 && (
                  <div className="mt-4 border-t border-ink-900/10 pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Latest update</p>
                    <p className="mt-1 text-[11px] text-ink-600">
                      {order.statusHistory[order.statusHistory.length - 1].note}
                    </p>
                    <p className="text-[9px] text-ink-400">
                      {formatDateTime(order.statusHistory[order.statusHistory.length - 1].at)}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to="/account/orders" className="btn-dark btn-sm">
                    Full order details
                  </Link>
                  <Link to="/safety#delivery" className="btn-outline btn-sm">
                    Delivery information
                  </Link>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-bold">Delivery depends on verified serviceability.</p>
                <p className="mt-0.5 text-gold-800/90">
                  Dispatch is confirmed by the store after reviewing eligibility and local permissions.
                  Timelines shown by carriers are estimates, not guarantees.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
