import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ShieldAlert,
  Truck,
  XCircle,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import Modal from '../components/Modal';
import { PageLoader } from '../components/Loaders';
import EmptyState from '../components/EmptyState';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import usePageMeta from '../hooks/usePageMeta';
import orderService from '../services/orderService';
import paymentService from '../services/paymentService';
import { apiMessage, resolveImage } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  ORDER_STATUS,
  ORDER_STEPS,
  formatDate,
  formatDateTime,
  formatINR,
  paymentMethodLabel,
} from '../utils/format';

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Could not load the payment gateway.'));
    document.body.appendChild(script);
  });
}

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const { push } = useToast();
  const justPlaced = Boolean(location.state?.justPlaced);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  usePageMeta({
    title: `Order ${orderNumber} — Agniya Crackers`,
    description: 'Your Agniya order confirmation, payment status and delivery details.',
  });

  const load = async () => {
    try {
      const data = await orderService.get(orderNumber);
      setOrder(data.order);
      setError('');
    } catch (apiError) {
      setError(apiMessage(apiError, 'We could not load this order.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber]);

  const handleSandboxPayment = async () => {
    setPaying(true);
    try {
      await paymentService.confirmSandbox(orderNumber);
      push('Sandbox payment recorded. No money was processed.');
      await load();
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not record the payment.'), 'error');
    } finally {
      setPaying(false);
    }
  };

  const handleRazorpayPayment = async () => {
    setPaying(true);
    try {
      const data = await paymentService.initiate(orderNumber);
      if (data.payment?.provider !== 'razorpay') {
        throw new Error(data.payment?.message || 'The payment gateway is not configured.');
      }
      await loadRazorpay();
      await new Promise((resolve, reject) => {
        const gateway = new window.Razorpay({
          key: data.payment.keyId,
          amount: data.payment.amount,
          currency: data.payment.currency,
          name: 'Agniya Crackers',
          description: `Order ${orderNumber}`,
          order_id: data.payment.gatewayOrderId,
          handler: async (response) => {
            try {
              await paymentService.verify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                orderNumber,
              });
              push('Payment verified. Your order is confirmed.');
              await load();
              resolve(true);
            } catch (apiError) {
              reject(apiError);
            }
          },
          modal: {
            ondismiss: () => reject(new Error('Payment was cancelled. You can retry any time.')),
          },
          theme: { color: '#4a0e1e' },
        });
        gateway.open();
      });
    } catch (apiError) {
      push(apiMessage(apiError, 'The payment could not be completed.'), 'error');
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await orderService.cancel(order._id, cancelReason.trim() || 'Cancelled by the customer');
      push('Order cancelled. Stock has been restored.');
      setCancelOpen(false);
      await load();
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not cancel the order.'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Loading your order…" />;

  if (error || !order) {
    return (
      <>
        <PageHero
          eyebrow="Order"
          title="We couldn’t find that order."
          description="Check the order reference, or sign in with the account used at checkout."
          crumbs={[{ label: 'Orders', to: '/account/orders' }, { label: 'Order' }]}
        />
        <div className="container-x py-12">
          <EmptyState
            icon={Package}
            title="Order unavailable"
            description={error || 'This order may belong to a different account.'}
            action={
              <Link to="/account/orders" className="btn-dark btn-sm">
                View my orders
              </Link>
            }
          />
        </div>
      </>
    );
  }

  const cancelled = order.status === 'cancelled';
  const stepIndex = ORDER_STEPS.indexOf(order.status);
  const canCancel = ['placed', 'confirmed', 'packed'].includes(order.status);
  const payment = order.payment || {};
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const paymentError = location.state?.paymentError;

  return (
    <>
      <PageHero
        eyebrow={justPlaced ? 'Order placed' : `Order ${order.orderNumber}`}
        title={
          justPlaced ? (
            <>
              Thank you — your order is <span className="italic text-maroon-800">in.</span>
            </>
          ) : (
            <>
              Order <span className="italic text-maroon-800">{order.orderNumber}</span>
            </>
          )
        }
        description={
          justPlaced
            ? 'We have received your order and will review eligibility and delivery details before dispatch.'
            : 'Track the status, review payment and manage this order below.'
        }
        crumbs={[{ label: 'My orders', to: '/account/orders' }, { label: order.orderNumber }]}
      >
        <div className="flex flex-wrap gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={payment.status} />
        </div>
      </PageHero>

      <section className="container-x py-8 sm:py-10">
        {paymentError && (
          <div className="mb-5 flex items-start gap-2 rounded-2xl border border-gold-300/70 bg-gold-50 px-4 py-3 text-xs leading-relaxed text-gold-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            The order was created, but the payment step could not start: {paymentError}. You can retry
            from the payment panel below.
          </div>
        )}

        {cancelled ? (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-bold text-rose-900">This order was cancelled</p>
              <p className="mt-1 text-xs leading-relaxed text-rose-700/90">
                {order.cancelReason || 'The order was cancelled and reserved stock was restored.'}
                {payment.status === 'refunded' && ' Any captured payment is shown as refunded.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-5 rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">Progress</p>
                <p className="mt-1 text-sm font-bold text-ink-900">
                  {ORDER_STATUS[order.status]?.label || order.status}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-500">
                  {ORDER_STATUS[order.status]?.description}
                </p>
              </div>
              <Link to="/track-order" className="link-arrow group">
                Track publicly <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <ol className="mt-5 grid gap-2 sm:grid-cols-5">
              {ORDER_STEPS.map((step, index) => {
                const done = index <= stepIndex;
                const current = index === stepIndex;
                return (
                  <li key={step} className="flex items-center gap-2 sm:flex-col sm:items-start">
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${
                        done
                          ? 'border-maroon-800 bg-maroon-800 text-cream-50'
                          : 'border-ink-200 bg-cream-100 text-ink-400'
                      } ${current ? 'ring-2 ring-gold-400 ring-offset-2' : ''}`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    <div className="sm:mt-1.5">
                      <p className={`text-[11px] font-bold ${done ? 'text-ink-900' : 'text-ink-400'}`}>
                        {ORDER_STATUS[step]?.label || step}
                      </p>
                      <p className="text-[9px] uppercase tracking-wide text-ink-400 sm:hidden">
                        {done ? 'Complete' : 'Pending'}
                      </p>
                    </div>
                    {index < ORDER_STEPS.length - 1 && (
                      <span
                        className={`hidden h-px flex-1 sm:block ${
                          index < stepIndex ? 'bg-maroon-700' : 'bg-ink-200'
                        }`}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
              <div className="flex items-center justify-between border-b border-ink-900/10 bg-cream-50 px-5 py-3.5">
                <p className="text-sm font-bold text-ink-900">Items in this order</p>
                <span className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="divide-y divide-ink-900/[0.06]">
                {order.items.map((item, index) => (
                  <div key={`${item.product}-${index}`} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                    <Link
                      to={item.slug ? `/product/${item.slug}` : '/catalogue'}
                      className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-100"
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
                        className="line-clamp-2 text-xs font-bold text-ink-900 hover:text-maroon-800"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-[10px] text-ink-400">
                        {item.unit} · Qty {item.quantity} × {formatINR(item.price)}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold tabular-nums text-ink-900">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-dashed border-ink-900/15 bg-cream-50/60 px-5 py-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-500">Subtotal</span>
                  <span className="font-semibold tabular-nums text-ink-800">{formatINR(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Coupon {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span className="font-semibold tabular-nums">−{formatINR(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-ink-500">Delivery</span>
                  <span className="font-semibold tabular-nums text-ink-800">
                    {order.deliveryFee > 0 ? formatINR(order.deliveryFee) : 'Free'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-ink-900/10 pt-2">
                  <span className="font-bold text-ink-900">Total</span>
                  <span className="font-display text-lg font-semibold tabular-nums text-ink-900">
                    {formatINR(order.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                  <MapPin className="h-3.5 w-3.5 text-gold-600" /> Delivery address
                </p>
                <p className="mt-2.5 text-sm font-bold text-ink-900">{order.customer.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
                  {order.address.line1}
                  {order.address.line2 ? `, ${order.address.line2}` : ''}
                  <br />
                  {order.address.city}, {order.address.state} — {order.address.pincode}
                  <br />
                  {order.customer.phone}
                </p>
                <p className="mt-2 text-[10px] text-ink-400">{order.customer.email}</p>
              </div>

              <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                  <CreditCard className="h-3.5 w-3.5 text-gold-600" /> Payment
                </p>
                <p className="mt-2.5 text-sm font-bold text-ink-900">
                  {paymentMethodLabel(payment.method)}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <PaymentStatusBadge status={payment.status} />
                  {payment.provider && (
                    <span className="text-[10px] uppercase tracking-wide text-ink-400">
                      {payment.provider}
                    </span>
                  )}
                </div>
                {payment.paidAt && (
                  <p className="mt-2 text-[10px] text-ink-400">Paid {formatDateTime(payment.paidAt)}</p>
                )}

                {payment.status === 'pending' && order.status !== 'cancelled' && (
                  <div className="mt-3">
                    {payment.provider === 'sandbox' ? (
                      <>
                        <button
                          type="button"
                          onClick={handleSandboxPayment}
                          disabled={paying}
                          className="btn-gold btn-sm w-full"
                        >
                          {paying ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Complete sandbox payment
                        </button>
                        <p className="mt-1.5 text-[9.5px] leading-relaxed text-ink-400">
                          Test mode only. No money is processed and no card details are collected.
                        </p>
                      </>
                    ) : payment.method !== 'cod' ? (
                      <button
                        type="button"
                        onClick={handleRazorpayPayment}
                        disabled={paying}
                        className="btn-gold btn-sm w-full"
                      >
                        {paying ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CreditCard className="h-3.5 w-3.5" />
                        )}
                        Pay now
                      </button>
                    ) : (
                      <p className="text-[10px] text-ink-400">Payment is collected at delivery.</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {order.notes && (
              <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 text-xs shadow-card">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                  Order notes
                </p>
                <p className="mt-2 leading-relaxed text-ink-600">{order.notes}</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">
                Order details
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-500">Order number</dt>
                  <dd className="font-mono font-bold text-ink-900">{order.orderNumber}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-500">Placed</dt>
                  <dd className="font-semibold text-ink-800">{formatDate(order.createdAt)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-500">Payment</dt>
                  <dd className="font-semibold text-ink-800">{paymentMethodLabel(payment.method)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-500">Total</dt>
                  <dd className="font-extrabold text-ink-900">{formatINR(order.total)}</dd>
                </div>
              </dl>

              <div className="mt-4 space-y-2">
                <Link to="/account/orders" className="btn-dark btn-sm w-full">
                  <Package className="h-3.5 w-3.5" /> My orders
                </Link>
                <Link to="/catalogue" className="btn-outline btn-sm w-full">
                  Continue shopping
                </Link>
                {canCancel && (
                  <button
                    type="button"
                    onClick={() => setCancelOpen(true)}
                    className="btn-ghost btn-sm w-full text-maroon-700"
                  >
                    Cancel this order
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-cream-100/60 p-4 text-[10px] leading-relaxed text-ink-500">
              <p className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-ink-600">
                <Truck className="h-3.5 w-3.5 text-gold-600" /> Delivery &amp; compliance
              </p>
              <p className="mt-1.5">
                Dispatch timing and delivery are confirmed by the store after eligibility and
                serviceability review. Fireworks are a regulated category and deliveries are limited to
                verified PIN codes.
              </p>
              <Link to="/safety#delivery" className="mt-2 inline-block font-bold text-maroon-800 underline underline-offset-2">
                Delivery details
              </Link>
            </div>

            <div className="rounded-2xl border border-gold-300/70 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900">
              <p className="flex items-center gap-1.5 font-bold uppercase tracking-wide">
                <ShieldAlert className="h-3.5 w-3.5" /> Safety reminder
              </p>
              <p className="mt-1.5">
                Use fireworks outdoors only, follow the pack instructions and local rules. Keep water
                nearby and never allow unsupervised use by children.
              </p>
              <Link to="/safety#safety" className="mt-2 inline-block font-bold underline underline-offset-2">
                Safety instructions
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        description="Reserved stock is restored when an order is cancelled before packing."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setCancelOpen(false)} className="btn-ghost btn-sm">
              Keep order
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="btn-dark btn-sm"
            >
              {cancelling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Confirm cancellation
            </button>
          </div>
        }
      >
        <label className="label" htmlFor="cancel-reason">
          Reason <span className="font-normal normal-case tracking-normal">(optional)</span>
        </label>
        <textarea
          id="cancel-reason"
          rows={3}
          value={cancelReason}
          onChange={(event) => setCancelReason(event.target.value)}
          maxLength={300}
          className="input resize-none"
          placeholder="Let us know why you are cancelling…"
        />
        <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-ink-400">
          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Orders can be cancelled online until they are packed. After dispatch, please contact the
          store.
        </p>
      </Modal>
    </>
  );
}
