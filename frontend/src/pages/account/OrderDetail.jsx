import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import Modal from '../../components/Modal';
import { PageLoader } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';
import usePageMeta from '../../hooks/usePageMeta';
import { useToast } from '../../context/ToastContext';
import orderService from '../../services/orderService';
import { apiMessage, resolveImage } from '../../services/api';
import {
  ORDER_STATUS,
  ORDER_STEPS,
  formatDate,
  formatDateTime,
  formatINR,
  paymentMethodLabel,
} from '../../utils/format';

export default function OrderDetail() {
  const { id } = useParams();
  const { push } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  usePageMeta({
    title: 'Order details — Agniya Crackers',
    description: 'Review your Agniya order, delivery address, payment status and cancellation options.',
  });

  const load = async () => {
    try {
      const data = await orderService.get(id);
      setOrder(data.order);
      setError('');
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not load this order.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await orderService.cancel(order._id, reason.trim() || 'Cancelled by the customer');
      push('Order cancelled. Stock has been restored.');
      setCancelOpen(false);
      await load();
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not cancel the order.'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Loading order…" />;

  if (error || !order) {
    return (
      <EmptyState
        icon={Package}
        title="Order unavailable"
        description={error || 'We could not find this order in your account.'}
        action={
          <Link to="/account/orders" className="btn-dark btn-sm">
            Back to orders
          </Link>
        }
      />
    );
  }

  const cancelled = order.status === 'cancelled';
  const stepIndex = ORDER_STEPS.indexOf(order.status);
  const canCancel = ['placed', 'confirmed', 'packed'].includes(order.status);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-1.5 text-[11px] font-bold text-ink-500 hover:text-maroon-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-mono text-lg font-bold text-ink-900 sm:text-xl">{order.orderNumber}</h2>
          <p className="mt-1 text-[11px] text-ink-400">
            Placed {formatDate(order.createdAt)} · {itemCount} items · {formatINR(order.total)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.payment?.status} />
        </div>
      </div>

      {cancelled ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-relaxed text-rose-700">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold text-rose-900">Order cancelled</p>
            <p className="mt-0.5">{order.cancelReason || 'The order was cancelled and stock restored.'}</p>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-ink-900">
              {ORDER_STATUS[order.status]?.label}
              <span className="ml-2 font-normal text-ink-400">
                {ORDER_STATUS[order.status]?.description}
              </span>
            </p>
            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="text-[10px] font-bold uppercase tracking-wide text-maroon-700 underline underline-offset-2"
              >
                Cancel order
              </button>
            )}
          </div>
          <ol className="mt-4 grid gap-2 sm:grid-cols-5">
            {ORDER_STEPS.map((step, index) => {
              const done = index <= stepIndex;
              return (
                <li key={step} className="flex items-center gap-2 sm:flex-col sm:items-start">
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[9px] font-bold ${
                      done
                        ? 'border-maroon-800 bg-maroon-800 text-cream-50'
                        : 'border-ink-200 bg-cream-100 text-ink-400'
                    } ${index === stepIndex ? 'ring-2 ring-gold-400 ring-offset-1' : ''}`}
                  >
                    {done ? <Check className="h-3 w-3" /> : index + 1}
                  </span>
                  <span className={`text-[10px] font-bold ${done ? 'text-ink-800' : 'text-ink-400'}`}>
                    {ORDER_STATUS[step]?.label || step}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_290px]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
            <p className="border-b border-ink-900/[0.06] bg-cream-50 px-4 py-2.5 text-xs font-bold text-ink-900">
              Items
            </p>
            <div className="divide-y divide-ink-900/[0.06]">
              {order.items.map((item, index) => (
                <div key={`${item.product}-${index}`} className="flex items-center gap-3 px-4 py-3">
                  <Link
                    to={item.slug ? `/product/${item.slug}` : '/catalogue'}
                    className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-100"
                  >
                    <img
                      src={resolveImage(item.image)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={item.slug ? `/product/${item.slug}` : '/catalogue'}
                      className="line-clamp-2 text-[11px] font-bold text-ink-900 hover:text-maroon-800"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-[10px] text-ink-400">
                      {item.unit} · Qty {item.quantity} × {formatINR(item.price)}
                    </p>
                  </div>
                  <span className="text-[11px] font-extrabold tabular-nums text-ink-900">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 border-t border-dashed border-ink-900/15 bg-cream-50/60 px-4 py-3 text-[11px]">
              <div className="flex justify-between">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-semibold">{formatINR(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span className="font-semibold">−{formatINR(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-500">Delivery</span>
                <span className="font-semibold">
                  {order.deliveryFee > 0 ? formatINR(order.deliveryFee) : 'Free'}
                </span>
              </div>
              <div className="flex justify-between border-t border-ink-900/10 pt-1.5">
                <span className="font-bold">Total</span>
                <span className="font-extrabold">{formatINR(order.total)}</span>
              </div>
            </div>
          </div>

          {order.statusHistory?.length > 0 && (
            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                <Clock className="h-3.5 w-3.5 text-gold-600" /> Order timeline
              </p>
              <ul className="mt-3 space-y-3">
                {[...order.statusHistory].reverse().map((entry, index) => (
                  <li key={`${entry.status}-${index}`} className="flex gap-3">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold-500" />
                    <div>
                      <p className="text-[11px] font-bold text-ink-800">
                        {ORDER_STATUS[entry.status]?.label || entry.status}
                      </p>
                      <p className="text-[10px] leading-relaxed text-ink-400">{entry.note}</p>
                      <p className="text-[9px] text-ink-300">{formatDateTime(entry.at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
              <MapPin className="h-3.5 w-3.5 text-gold-600" /> Delivery
            </p>
            <p className="mt-2 text-xs font-bold text-ink-900">{order.customer.name}</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-ink-500">
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ''}
              <br />
              {order.address.city}, {order.address.state} — {order.address.pincode}
              <br />
              {order.customer.phone}
            </p>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
              <CreditCard className="h-3.5 w-3.5 text-gold-600" /> Payment
            </p>
            <p className="mt-2 text-xs font-bold text-ink-900">
              {paymentMethodLabel(order.payment?.method)}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <PaymentStatusBadge status={order.payment?.status} />
              <span className="text-[9px] uppercase tracking-wide text-ink-400">
                {order.payment?.provider}
              </span>
            </div>
            {order.payment?.paidAt && (
              <p className="mt-1.5 text-[9px] text-ink-400">Paid {formatDateTime(order.payment.paidAt)}</p>
            )}
            {order.payment?.status === 'pending' && (
              <Link
                to={`/order-confirmation/${order.orderNumber}`}
                className="btn-outline btn-sm mt-3 w-full"
              >
                Payment options
              </Link>
            )}
          </div>

          {order.notes && (
            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 text-[10.5px] shadow-card">
              <p className="text-[9px] font-bold uppercase tracking-wide text-ink-400">Notes</p>
              <p className="mt-1 leading-relaxed text-ink-600">{order.notes}</p>
            </div>
          )}

          <div className="rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900">
            <p className="flex items-center gap-1.5 font-bold uppercase tracking-wide">
              <ShieldAlert className="h-3.5 w-3.5" /> Regulated category
            </p>
            <p className="mt-1">
              Delivery is limited to verified PIN codes. Follow local rules and the safety instructions
              supplied with the products.
            </p>
            <Link to="/safety" className="mt-1.5 inline-block font-bold underline underline-offset-2">
              Safety &amp; legal notes
            </Link>
          </div>
        </div>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        description="Stock is restored when you cancel before packing."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setCancelOpen(false)} className="btn-ghost btn-sm">
              Keep order
            </button>
            <button type="button" onClick={handleCancel} disabled={cancelling} className="btn-dark btn-sm">
              {cancelling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Confirm cancellation
            </button>
          </div>
        }
      >
        <label className="label" htmlFor="account-cancel-reason">
          Reason <span className="font-normal normal-case tracking-normal">(optional)</span>
        </label>
        <textarea
          id="account-cancel-reason"
          rows={3}
          maxLength={300}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="input resize-none"
        />
        <p className="mt-2 text-[10px] text-ink-400">
          Orders cannot be cancelled online once they are shipped or delivered.
        </p>
      </Modal>
    </div>
  );
}
