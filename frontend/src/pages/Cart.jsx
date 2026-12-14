import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  LogIn,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import QuantityStepper from '../components/QuantityStepper';
import OrderSummary from '../components/OrderSummary';
import ComplianceNotice from '../components/ComplianceNotice';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Loaders';
import usePageMeta from '../hooks/usePageMeta';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSystem } from '../context/SystemContext';
import { useToast } from '../context/ToastContext';
import { resolveImage } from '../services/api';
import { formatINR } from '../utils/format';

export default function Cart() {
  const {
    items,
    pricing,
    coupon,
    loading,
    busy,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { user } = useAuth();
  const { config } = useSystem();
  const { push } = useToast();
  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [clearing, setClearing] = useState(false);

  usePageMeta({
    title: 'Your cart — Agniya Crackers',
    description: 'Review your festive selection, apply a coupon and continue to checkout.',
  });

  const handleApply = async (event) => {
    event.preventDefault();
    if (!code.trim()) {
      push('Enter a coupon code first.', 'info');
      return;
    }
    setApplying(true);
    const ok = await applyCoupon(code.trim());
    setApplying(false);
    if (ok) setCode('');
  };

  const handleClear = async () => {
    setClearing(true);
    await clearCart();
    setClearing(false);
  };

  if (loading) return <PageLoader label="Loading your cart…" />;

  if (!items.length) {
    return (
      <>
        <PageHero
          eyebrow="Your cart"
          title="Nothing sparking just yet."
          description="Your cart is empty. Browse the festive collection and add a few pieces to begin."
          crumbs={[{ label: 'Cart' }]}
        />
        <div className="container-x py-12">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Start with the best sellers, or explore the full catalogue by collection."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/catalogue" className="btn-gold btn-sm">
                  Shop the collection <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link to="/catalogue?bestSeller=true" className="btn-outline btn-sm">
                  Best sellers
                </Link>
              </div>
            }
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Your cart"
        title="A celebration in progress."
        description="Review your selection, adjust quantities and apply a coupon. Checkout availability depends on regulatory verification and your PIN code."
        crumbs={[{ label: 'Cart' }]}
      >
        <button
          type="button"
          onClick={handleClear}
          disabled={busy || clearing}
          className="btn-outline btn-sm"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear cart
        </button>
      </PageHero>

      <section className="container-x py-8 sm:py-10">
        <div className="grid gap-7 lg:grid-cols-[1fr_364px]">
          <div className="space-y-4">
            {!config.purchasingEnabled && <ComplianceNotice />}

            <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
              <div className="hidden grid-cols-[1fr_130px_130px_40px] gap-4 border-b border-ink-900/10 bg-cream-50 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400 sm:grid">
                <span>Item</span>
                <span className="text-center">Quantity</span>
                <span className="text-right">Line total</span>
                <span />
              </div>

              <div className="divide-y divide-ink-900/[0.06]">
                {items.map((item) => {
                  const max = Math.max(1, Math.min(50, Number(item.stock) || 50));
                  return (
                    <div
                      key={item.productId}
                      className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_130px_130px_40px] sm:items-center sm:gap-4 sm:px-5"
                    >
                      <div className="flex items-start gap-3">
                        <Link
                          to={`/product/${item.slug}`}
                          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-100"
                        >
                          <img
                            src={resolveImage(item.image)}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="line-clamp-2 text-sm font-bold text-ink-900 hover:text-maroon-800"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 text-[11px] text-ink-400">
                            {item.unit}
                            {item.category?.name ? ` · ${item.category.name}` : ''}
                          </p>
                          <p className="mt-1.5 text-xs font-semibold text-ink-700">
                            {formatINR(item.price)}
                            {Number(item.mrp) > Number(item.price) && (
                              <span className="ml-1.5 text-[11px] font-normal text-ink-400 line-through">
                                {formatINR(item.mrp)}
                              </span>
                            )}
                          </p>
                          {Number(item.stock) <= 5 && (
                            <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-maroon-700">
                              Only {item.stock} available
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-center">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-ink-400 sm:hidden">
                          Qty
                        </span>
                        <QuantityStepper
                          value={item.quantity}
                          onChange={(quantity) => updateQuantity(item.productId, quantity)}
                          min={1}
                          max={max}
                          disabled={busy}
                          size="sm"
                          onRemoveAtMin
                        />
                      </div>

                      <div className="flex items-center justify-between sm:block sm:text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-ink-400 sm:hidden">
                          Line total
                        </span>
                        <span className="text-sm font-extrabold tabular-nums text-ink-900">
                          {formatINR(item.lineTotal ?? item.price * item.quantity)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        disabled={busy}
                        className="justify-self-end rounded-full p-2 text-ink-300 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-50 text-gold-700">
                  <Tag className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-900">Coupon</p>
                  <p className="text-[11px] text-ink-400">One coupon per order, subject to minimum value.</p>
                </div>
              </div>

              {!user ? (
                <div className="mt-3 flex flex-col gap-2 rounded-xl bg-cream-100 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-ink-500">Sign in to apply a coupon to this cart.</p>
                  <Link to="/login?redirect=/cart" className="btn-dark btn-sm shrink-0">
                    <LogIn className="h-3.5 w-3.5" /> Sign in
                  </Link>
                </div>
              ) : coupon?.code ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-emerald-800">{coupon.code}</p>
                    <p className="text-[10px] text-emerald-700/80">
                      {coupon.description || coupon.message || 'Coupon applied.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[10px] font-bold uppercase tracking-wide text-emerald-800 underline underline-offset-2"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="mt-3 flex gap-2">
                  <input
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    aria-label="Coupon code"
                    className="input h-10 flex-1 py-2 font-mono text-xs uppercase tracking-wider"
                    maxLength={24}
                  />
                  <button type="submit" className="btn-dark btn-sm shrink-0" disabled={applying || busy}>
                    {applying ? 'Applying…' : 'Apply'}
                  </button>
                </form>
              )}

              <p className="mt-2 text-[10px] text-ink-400">
                Coupons are validated on the server. Discounts apply to the item subtotal and cannot
                exceed the order value.
              </p>
            </div>

            <Link to="/catalogue" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-500 hover:text-maroon-800">
              ← Continue shopping
            </Link>
          </div>

          <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <OrderSummary pricing={pricing} coupon={coupon} title="Cart totals">
              {!user ? (
                <Link to="/login?redirect=/checkout" className="btn-gold w-full">
                  <Lock className="h-4 w-4" /> Sign in to checkout
                </Link>
              ) : config.purchasingEnabled ? (
                <Link to="/checkout" className="btn-gold w-full">
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button type="button" disabled className="btn-gold w-full">
                  <Lock className="h-4 w-4" /> Checkout temporarily paused
                </button>
              )}
              <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-ink-400">
                <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                Delivery is limited to verified serviceable PIN codes. Final eligibility is confirmed
                before payment.
              </p>
            </OrderSummary>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-cream-100/60 p-4 text-[10px] leading-relaxed text-ink-500">
              <p className="font-bold uppercase tracking-wide text-ink-600">A note on fireworks</p>
              <p className="mt-1.5">
                Fireworks are a regulated category. By placing an order you confirm you are legally
                eligible to purchase them and will follow all applicable local rules and safety
                instructions.
              </p>
              <Link to="/safety" className="mt-2 inline-block font-bold text-maroon-800 underline underline-offset-2">
                Read safety &amp; legal notes
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
