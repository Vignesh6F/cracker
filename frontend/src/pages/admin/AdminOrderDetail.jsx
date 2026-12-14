import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  UserRound,
} from 'lucide-react';
import Modal from '../../components/Modal';
import { PageLoader } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/StatusBadge';
import usePageMeta from '../../hooks/usePageMeta';
import orderService from '../../services/orderService';
import { apiMessage, resolveImage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ORDER_STATUS,
  formatDateTime,
  formatINR,
  paymentMethodLabel,
} from '../../utils/format';

const TRANSITIONS = {
  placed: ['confirmed'],
  confirmed: ['packed'],
  packed: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const PAYMENT_OPTIONS = ['pending', 'paid', 'failed', 'refunded'];

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { push } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  usePageMeta({
    title: 'Order detail — Agniya admin',
    description: 'Update order status, payment state and cancellations.',
  });

  const load = async () => {
    try {
      const data = await orderService.adminGet(id);
      setOrder(data.order);
      setPaymentStatus(data.order.payment?.status || 'pending');
      setPaymentReference(data.order.payment?.reference || '');
      setNextStatus(TRANSITIONS[data.order.status]?.[0] || '');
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

  const handleStatus = async (event) => {
    event.preventDefault();
    if (!nextStatus) return;
    setUpdatingStatus(true);
    try {
      const data = await orderService.adminUpdateStatus(id, {
        status: nextStatus,
        note: statusNote.trim(),
      });
      setOrder(data.order);
      setStatusNote('');
      setNextStatus(TRANSITIONS[data.order.status]?.[0] || '');
      push(data.message || 'Order status updated.');
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not update the status.'), 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePayment = async (event) => {
    event.preventDefault();
    setUpdatingPayment(true);
    try {
      const data = await orderService.adminUpdatePayment(id, {
        status: paymentStatus,
        ...(paymentReference.trim() ? { reference: paymentReference.trim() } : {}),
      });
      setOrder(data.order);
      push(data.message || 'Payment status updated.');
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not update the payment status.'), 'error');
    } finally {
      setUpdatingPayment(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const data = await orderService.adminCancel(id, cancelReason.trim() || 'Cancelled by the store');
      setOrder(data.order);
      setCancelOpen(false);
      setCancelReason('');
      push(data.message || 'Order cancelled and stock restored.');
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
        description={error || 'This order could not be found.'}
        action={
          <Link to="/admin/orders" className="btn-dark btn-sm">
            Back to orders
          </Link>
        }
      />
    );
  }

  const canCancel = ['placed', 'confirmed', 'packed'].includes(order.status);
  const nextOptions = TRANSITIONS[order.status] || [];
  const customerId = order.user?._id || order.user;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-ink-500 hover:text-maroon-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
      </Link>

      <div className="mt-3 mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-700">Order</p>
          <h1 className="mt-1 font-mono text-xl font-bold text-ink-900 sm:text-2xl">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-[11px] text-ink-400">
            Placed {formatDateTime(order.createdAt)} · {itemCount} items · {formatINR(order.total)}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.payment?.status} />
        </div>
      </div>

      {order.payment?.status === 'failed' && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          The last payment attempt failed. Review the payment reference, or contact the customer before
          dispatching.
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-ink-900/10 bg-cream-50 px-4 py-2.5">
              <p className="text-xs font-bold text-ink-900">Items</p>
              <span className="text-[9px] font-bold uppercase tracking-wide text-ink-400">
                {itemCount} units
              </span>
            </div>
            <div className="divide-y divide-ink-900/[0.06]">
              {order.items.map((item, index) => (
                <div key={`${item.product}-${index}`} className="flex items-center gap-3 px-4 py-3">
                  <img
                    src={resolveImage(item.image)}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-lg bg-cream-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink-900">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-ink-400">
                      {item.unit} · {formatINR(item.price)} × {item.quantity}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-400">
                <UserRound className="h-3.5 w-3.5 text-gold-600" /> Customer
              </p>
              <p className="mt-2 text-sm font-bold text-ink-900">{order.customer.name}</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-ink-500">
                {order.customer.phone}
                <br />
                {order.customer.email}
              </p>
              {customerId && (
                <Link
                  to={`/admin/customers/${customerId}`}
                  className="mt-2 inline-block text-[10px] font-bold text-maroon-800 underline underline-offset-2"
                >
                  View customer profile
                </Link>
              )}
            </div>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-400">
                <MapPin className="h-3.5 w-3.5 text-gold-600" /> Delivery address
              </p>
              <p className="mt-2 text-[10.5px] leading-relaxed text-ink-600">
                <span className="font-bold text-ink-800">{order.address.label || 'Address'}</span>
                <br />
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ''}
                <br />
                {order.address.city}, {order.address.state} — {order.address.pincode}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <p className="text-xs font-bold text-ink-900">Status timeline</p>
            <ul className="mt-3 space-y-3">
              {[...order.statusHistory].reverse().map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold-500" />
                  <div>
                    <p className="text-[11px] font-bold text-ink-800">
                      {ORDER_STATUS[entry.status]?.label || entry.status}
                    </p>
                    <p className="text-[10px] leading-relaxed text-ink-500">{entry.note}</p>
                    <p className="text-[9px] text-ink-300">{formatDateTime(entry.at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-400">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> Compliance snapshot
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-[9px] uppercase tracking-wide text-ink-400">Legal flag at checkout</p>
                <p
                  className={`mt-0.5 text-[11px] font-bold ${
                    order.compliance?.legalEligibilityVerified ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {order.compliance?.legalEligibilityVerified ? 'Verified true' : 'Not verified'}
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-[9px] uppercase tracking-wide text-ink-400">Serviceable PIN code</p>
                <p
                  className={`mt-0.5 text-[11px] font-bold ${
                    order.compliance?.serviceablePincode ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {order.compliance?.serviceablePincode ? 'Confirmed' : 'Not confirmed'}
                </p>
              </div>
            </div>
            {order.compliance?.notice && (
              <p className="mt-3 text-[10px] leading-relaxed text-ink-500">{order.compliance.notice}</p>
            )}
            {order.compliance?.snapshotAt && (
              <p className="mt-1.5 text-[9px] text-ink-300">
                Snapshot {formatDateTime(order.compliance.snapshotAt)}
              </p>
            )}
          </div>

          {order.notes && (
            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 text-[11px] shadow-card">
              <p className="text-[9px] font-bold uppercase tracking-wide text-ink-400">Customer notes</p>
              <p className="mt-1 leading-relaxed text-ink-600">{order.notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Update status</h2>
            {nextOptions.length > 0 ? (
              <form onSubmit={handleStatus} className="mt-3 space-y-3">
                <div>
                  <label className="label" htmlFor="next-status">
                    Next status
                  </label>
                  <select
                    id="next-status"
                    className="input h-10 py-2 text-xs"
                    value={nextStatus}
                    onChange={(event) => setNextStatus(event.target.value)}
                  >
                    {nextOptions.map((status) => (
                      <option key={status} value={status}>
                        {ORDER_STATUS[status]?.label || status}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="status-note">
                    Note <span className="font-normal normal-case tracking-normal">(optional)</span>
                  </label>
                  <input
                    id="status-note"
                    className="input h-10 py-2 text-xs"
                    value={statusNote}
                    onChange={(event) => setStatusNote(event.target.value)}
                    maxLength={300}
                    placeholder="e.g. packed and ready for pickup"
                  />
                </div>
                <button type="submit" className="btn-dark btn-sm w-full" disabled={updatingStatus}>
                  {updatingStatus ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  Move to {ORDER_STATUS[nextStatus]?.label || nextStatus}
                </button>
              </form>
            ) : (
              <p className="mt-2 rounded-xl bg-cream-100 p-3 text-[10.5px] leading-relaxed text-ink-500">
                {order.status === 'cancelled'
                  ? 'This order is cancelled. Reserved stock has been restored.'
                  : 'This order is delivered. No further status changes are available.'}
              </p>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="btn-ghost btn-sm mt-2 w-full text-maroon-700"
              >
                Cancel order &amp; restore stock
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="flex items-center gap-1.5 text-lg">
              <CreditCard className="h-4 w-4 text-gold-600" /> Payment
            </h2>
            <p className="mt-1 text-[10px] text-ink-400">
              Method: {paymentMethodLabel(order.payment?.method)} · Provider: {order.payment?.provider || '—'}
            </p>
            <form onSubmit={handlePayment} className="mt-3 space-y-3">
              <div>
                <label className="label" htmlFor="payment-status">
                  Payment status
                </label>
                <select
                  id="payment-status"
                  className="input h-10 py-2 text-xs"
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value)}
                >
                  {PAYMENT_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="payment-reference">
                  Reference <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <input
                  id="payment-reference"
                  className="input h-10 py-2 font-mono text-[11px]"
                  value={paymentReference}
                  onChange={(event) => setPaymentReference(event.target.value)}
                  maxLength={120}
                  placeholder="Gateway reference"
                />
              </div>
              <button type="submit" className="btn-outline btn-sm w-full" disabled={updatingPayment}>
                {updatingPayment ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CreditCard className="h-3.5 w-3.5" />
                )}
                Save payment status
              </button>
            </form>
            <p className="mt-2 text-[9px] leading-relaxed text-ink-400">
              Marking a payment paid records it for reconciliation. Refunds for captured payments must be
              handled through the gateway or store policy.
            </p>
          </div>

          <div className="rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900">
            <p className="flex items-center gap-1.5 font-bold uppercase tracking-wide">
              <Truck className="h-3.5 w-3.5" /> Dispatch reminder
            </p>
            <p className="mt-1.5 text-gold-800/90">
              Confirm serviceability and safety guidance before dispatch. Do not imply certifications or
              delivery guarantees that have not been verified. Where COD is collected at delivery, mark
              the order delivered only after collection.
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        description="Reserved stock is restored. If the payment was paid, it is marked refunded for follow-up."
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
        <label className="label" htmlFor="admin-cancel-reason">
          Reason <span className="font-normal normal-case tracking-normal">(optional)</span>
        </label>
        <textarea
          id="admin-cancel-reason"
          rows={3}
          maxLength={300}
          value={cancelReason}
          onChange={(event) => setCancelReason(event.target.value)}
          className="input resize-none"
          placeholder="Out of stock, eligibility issue, customer request…"
        />
      </Modal>
    </div>
  );
}
