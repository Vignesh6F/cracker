import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  MapPin,
  ShieldAlert,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import OrderSummary from '../components/OrderSummary';
import ComplianceNotice from '../components/ComplianceNotice';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Loaders';
import usePageMeta from '../hooks/usePageMeta';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSystem } from '../context/SystemContext';
import { useToast } from '../context/ToastContext';
import orderService from '../services/orderService';
import { apiMessage } from '../services/api';
import { cx } from '../utils/format';

const PAYMENT_METHODS = [
  {
    id: 'upi',
    title: 'UPI',
    description: 'Pay using any UPI app. Processed through the configured payment gateway.',
    icon: Smartphone,
  },
  {
    id: 'gateway',
    title: 'Card / netbanking',
    description: 'Cards and netbanking via a PCI-compliant gateway. Card details never reach our servers.',
    icon: CreditCard,
  },
  {
    id: 'cod',
    title: 'Cash on delivery',
    description: 'Available only where the store has enabled COD for your PIN code.',
    icon: Wallet,
  },
];

const EMPTY_ADDRESS = {
  label: 'Home',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, pricing, coupon, loading, refreshCart } = useCart();
  const { config } = useSystem();
  const { push } = useToast();

  const defaultAddress =
    user?.addresses?.find((address) => address.isDefault) || user?.addresses?.[0] || null;

  const [selectedAddress, setSelectedAddress] = useState(defaultAddress?.id || 'new');
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [customer, setCustomer] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || defaultAddress?.phone || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [notes, setNotes] = useState('');
  const [legalConfirmed, setLegalConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Checkout — Agniya Crackers',
    description: 'Complete your festive order with a serviceable delivery address and a supported payment method.',
  });

  const availableMethods = useMemo(
    () =>
      PAYMENT_METHODS.filter((method) => method.id !== 'cod' || config.codAllowed),
    [config.codAllowed]
  );

  const activeAddress = useMemo(() => {
    if (selectedAddress === 'new') return { ...address, id: 'new', fullName: customer.name, phone: customer.phone };
    const saved = user?.addresses?.find((entry) => entry.id === selectedAddress);
    return saved || { ...EMPTY_ADDRESS, id: 'new' };
  }, [selectedAddress, address, user?.addresses, customer.name, customer.phone]);

  const serviceable = (config.serviceablePincodes || []).includes(activeAddress.pincode || '');
  const pincodeKnown = /^\d{6}$/.test(activeAddress.pincode || '');

  const updateAddress = (field) => (event) =>
    setAddress((current) => ({ ...current, [field]: event.target.value }));

  const updateCustomer = (field) => (event) =>
    setCustomer((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!items.length) {
      setError('Your cart is empty. Add a piece before checking out.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(customer.phone)) {
      setError('Enter a valid 10-digit Indian mobile number for the order contact.');
      return;
    }
    if (!pincodeKnown) {
      setError('Enter a valid 6-digit delivery PIN code.');
      return;
    }
    if (!serviceable) {
      setError(
        `Delivery is not currently available for PIN code ${activeAddress.pincode}. We only accept orders for PIN codes where carrier and local permissions are verified.`
      );
      return;
    }
    if (!legalConfirmed) {
      setError('Please confirm the eligibility and safety statement before continuing.');
      return;
    }
    if (selectedAddress === 'new') {
      if (!address.line1.trim() || !address.city.trim() || !address.state.trim()) {
        setError('Complete the delivery address, city and state.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const data = await orderService.checkout({
        customer: {
          name: customer.name.trim(),
          phone: customer.phone,
          email: customer.email.trim(),
        },
        address: {
          label: activeAddress.label || 'Home',
          line1: activeAddress.line1,
          line2: activeAddress.line2 || '',
          city: activeAddress.city,
          state: activeAddress.state,
          pincode: activeAddress.pincode,
        },
        paymentMethod,
        notes: notes.trim(),
      });
      await refreshCart();
      push(data.message || 'Order placed successfully.');
      navigate(`/order-confirmation/${data.order.orderNumber}`, {
        replace: true,
        state: { justPlaced: true, payment: data.payment, paymentError: data.paymentError },
      });
    } catch (apiError) {
      setError(apiMessage(apiError, 'We could not place the order. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Preparing checkout…" />;

  if (!items.length) {
    return (
      <>
        <PageHero
          eyebrow="Checkout"
          title="Your cart is empty."
          description="Add a few pieces to the cart before proceeding to checkout."
          crumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
        />
        <div className="container-x py-12">
          <EmptyState
            icon={Lock}
            title="Nothing to check out yet"
            description="The cart is empty, so checkout has nothing to process. Explore the collection to begin."
            action={
              <Link to="/catalogue" className="btn-gold btn-sm">
                Shop the collection
              </Link>
            }
          />
        </div>
      </>
    );
  }

  if (!config.purchasingEnabled) {
    return (
      <>
        <PageHero
          eyebrow="Checkout"
          title="Checkout is resting until verification is complete."
          description="We keep online payments switched off until the business’s regulatory, storage, transport and local permissions are verified. Your cart is saved."
          crumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
        />
        <div className="container-x py-8 sm:py-10">
          <div className="grid gap-7 lg:grid-cols-[1fr_364px]">
            <div className="space-y-4">
              <ComplianceNotice />
              <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-500">
                  <ShieldAlert className="h-4 w-4 text-gold-600" /> Verification checklist
                </div>
                <ul className="mt-4 space-y-3">
                  {[
                    {
                      done: config.legalEligibilityVerified,
                      label: 'Applicable explosives & fireworks licensing verified',
                      note: 'Confirmed through the business’s legal review and the server environment flag.',
                    },
                    {
                      done: config.adminEnabled,
                      label: 'Store ordering switch enabled',
                      note: 'Only available in admin once the licensing flag is true.',
                    },
                    {
                      done: config.serviceablePincodes?.length > 0,
                      label: 'Serviceable PIN codes configured',
                      note: 'Delivery is limited to PIN codes with verified carrier and local permissions.',
                    },
                    {
                      done: config.codAllowed,
                      label: 'Cash on delivery decision recorded',
                      note: 'COD is offered only if explicitly enabled and supported.',
                    },
                  ].map((item) => (
                    <li key={item.label} className="flex items-start gap-2.5">
                      <span
                        className={cx(
                          'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full',
                          item.done ? 'bg-emerald-100 text-emerald-700' : 'bg-gold-100 text-gold-700'
                        )}
                      >
                        {item.done ? <Check className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-ink-800">{item.label}</p>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-400">{item.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to="/cart" className="btn-dark btn-sm">
                    Back to cart
                  </Link>
                  <Link to="/safety#licensing" className="btn-outline btn-sm">
                    Licensing &amp; eligibility <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
            <OrderSummary pricing={pricing} coupon={coupon} title="Your cart">
              <p className="rounded-xl bg-cream-100 p-3 text-[10px] leading-relaxed text-ink-500">
                Your selection remains saved. Add or remove pieces any time from the cart.
              </p>
            </OrderSummary>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Checkout"
        title="A few details, then the celebration."
        description="Confirm your contact and delivery details, then choose a payment method. Delivery is accepted only for verified serviceable PIN codes."
        crumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]}
      >
        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
          <Lock className="h-3.5 w-3.5" /> Secure checkout
        </div>
      </PageHero>

      <section className="container-x py-8 sm:py-10">
        <form onSubmit={handleSubmit} className="grid gap-7 lg:grid-cols-[1fr_364px]">
          <div className="space-y-5">
            {error && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-cream-50">
                  1
                </span>
                <h2 className="text-lg">Contact details</h2>
              </div>
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="checkout-name">
                    Full name
                  </label>
                  <input
                    id="checkout-name"
                    className="input"
                    value={customer.name}
                    onChange={updateCustomer('name')}
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="checkout-phone">
                    Mobile number
                  </label>
                  <input
                    id="checkout-phone"
                    className="input"
                    value={customer.phone}
                    onChange={(event) =>
                      updateCustomer('phone')({
                        target: {
                          value: event.target.value.replace(/\D/g, '').slice(0, 10),
                        },
                      })
                    }
                    required
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    autoComplete="tel-national"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="checkout-email">
                    Email address
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    className="input"
                    value={customer.email}
                    onChange={updateCustomer('email')}
                    required
                    autoComplete="email"
                  />
                  <p className="mt-1.5 text-[10px] text-ink-400">
                    Order updates are sent to this email. Use the same email or mobile number to track
                    the order later.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-cream-50">
                  2
                </span>
                <h2 className="text-lg">Delivery address</h2>
              </div>

              {user?.addresses?.length > 0 && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {user.addresses.map((saved) => (
                    <label
                      key={saved.id}
                      className={cx(
                        'cursor-pointer rounded-xl border p-3 text-xs transition',
                        selectedAddress === saved.id
                          ? 'border-gold-500 bg-gold-50'
                          : 'border-ink-900/10 hover:border-gold-300'
                      )}
                    >
                      <span className="flex items-start gap-2">
                        <input
                          type="radio"
                          name="address"
                          value={saved.id}
                          checked={selectedAddress === saved.id}
                          onChange={() => setSelectedAddress(saved.id)}
                          className="mt-0.5 h-4 w-4 text-maroon-800 focus:ring-gold-500"
                        />
                        <span>
                          <span className="flex items-center gap-1.5 font-bold text-ink-800">
                            <MapPin className="h-3 w-3 text-gold-600" /> {saved.label}
                            {saved.isDefault && (
                              <span className="rounded-full bg-maroon-800 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-cream-50">
                                Default
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block leading-relaxed text-ink-500">
                            {saved.fullName}, {saved.line1}
                            {saved.line2 ? `, ${saved.line2}` : ''}, {saved.city}, {saved.state} —{' '}
                            {saved.pincode}
                          </span>
                        </span>
                      </span>
                    </label>
                  ))}
                  <label
                    className={cx(
                      'flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-semibold transition sm:col-span-2',
                      selectedAddress === 'new'
                        ? 'border-gold-500 bg-gold-50 text-gold-900'
                        : 'border-dashed border-ink-900/20 text-ink-600 hover:border-gold-400'
                    )}
                  >
                    <input
                      type="radio"
                      name="address"
                      value="new"
                      checked={selectedAddress === 'new'}
                      onChange={() => setSelectedAddress('new')}
                      className="h-4 w-4 text-maroon-800 focus:ring-gold-500"
                    />
                    Use a new address
                  </label>
                </div>
              )}

              {(selectedAddress === 'new' || !user?.addresses?.length) && (
                <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="checkout-line1">
                      Street address
                    </label>
                    <input
                      id="checkout-line1"
                      className="input"
                      value={address.line1}
                      onChange={updateAddress('line1')}
                      required={selectedAddress === 'new'}
                      minLength={5}
                      maxLength={160}
                      autoComplete="address-line1"
                      placeholder="House / flat number, street"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="checkout-line2">
                      Landmark or area{' '}
                      <span className="font-normal normal-case tracking-normal">(optional)</span>
                    </label>
                    <input
                      id="checkout-line2"
                      className="input"
                      value={address.line2}
                      onChange={updateAddress('line2')}
                      maxLength={160}
                      autoComplete="address-line2"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="checkout-city">
                      City
                    </label>
                    <input
                      id="checkout-city"
                      className="input"
                      value={address.city}
                      onChange={updateAddress('city')}
                      required={selectedAddress === 'new'}
                      minLength={2}
                      maxLength={80}
                      autoComplete="address-level2"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="checkout-state">
                      State
                    </label>
                    <input
                      id="checkout-state"
                      className="input"
                      value={address.state}
                      onChange={updateAddress('state')}
                      required={selectedAddress === 'new'}
                      minLength={2}
                      maxLength={80}
                      autoComplete="address-level1"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="checkout-pincode">
                      PIN code
                    </label>
                    <input
                      id="checkout-pincode"
                      className="input"
                      value={address.pincode}
                      onChange={(event) =>
                        updateAddress('pincode')({
                          target: { value: event.target.value.replace(/\D/g, '').slice(0, 6) },
                        })
                      }
                      required={selectedAddress === 'new'}
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      autoComplete="postal-code"
                    />
                  </div>
                </div>
              )}

              {pincodeKnown && (
                <p
                  className={cx(
                    'mt-3 flex items-start gap-1.5 rounded-xl px-3 py-2 text-[11px] leading-relaxed',
                    serviceable ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  )}
                >
                  {serviceable ? (
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  {serviceable
                    ? 'PIN code listed as serviceable. Dispatch timing is confirmed after order review.'
                    : 'This PIN code is not currently serviceable. Delivery is limited to verified areas.'}
                </p>
              )}

              <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-ink-400">
                <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                Serviceable PIN codes currently listed: {config.serviceablePincodes?.length ? config.serviceablePincodes.join(', ') : 'none configured'}.
              </p>
            </div>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-cream-50">
                  3
                </span>
                <h2 className="text-lg">Payment method</h2>
              </div>

              <div className="mt-4 space-y-2">
                {availableMethods.map(({ id, title, description, icon: Icon }) => (
                  <label
                    key={id}
                    className={cx(
                      'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition',
                      paymentMethod === id
                        ? 'border-gold-500 bg-gold-50'
                        : 'border-ink-900/10 hover:border-gold-300'
                    )}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={id}
                      checked={paymentMethod === id}
                      onChange={() => setPaymentMethod(id)}
                      className="mt-1 h-4 w-4 text-maroon-800 focus:ring-gold-500"
                    />
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-gold-700">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-xs font-bold text-ink-900">{title}</span>
                      <span className="mt-0.5 block text-[10.5px] leading-relaxed text-ink-500">
                        {description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>

              <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-ink-400">
                <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                {config.paymentProvider === 'razorpay'
                  ? 'Payments are processed by the configured gateway. We never collect or store card details.'
                  : 'Sandbox payment mode is active in this environment. No money will be processed until live gateway keys are configured.'}
              </p>
            </div>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
              <label className="label" htmlFor="checkout-notes">
                Order notes <span className="font-normal normal-case tracking-normal">(optional)</span>
              </label>
              <textarea
                id="checkout-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                maxLength={500}
                className="input resize-none"
                placeholder="Delivery instructions, preferred time, landmark…"
              />
            </div>

            <div className="rounded-2xl border border-gold-300/70 bg-gold-50 p-5">
              <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-gold-900">
                <input
                  type="checkbox"
                  checked={legalConfirmed}
                  onChange={(event) => setLegalConfirmed(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-gold-400 text-maroon-800 focus:ring-gold-500"
                  required
                />
                <span>
                  I confirm that I am legally eligible to purchase fireworks, that I will follow all
                  applicable local rules and the safety instructions supplied with the products, and
                  that the delivery PIN code provided is correct. I understand that this order is
                  subject to the store’s eligibility and serviceability verification.
                </span>
              </label>
            </div>
          </div>

          <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <OrderSummary pricing={pricing} coupon={coupon} title="Payment summary">
              <button type="submit" className="btn-gold w-full" disabled={submitting || !legalConfirmed}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Placing order…
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" /> Place order
                  </>
                )}
              </button>
              {!legalConfirmed && (
                <p className="mt-2 text-center text-[10px] text-ink-400">
                  Confirm the eligibility statement to continue.
                </p>
              )}
              <Link to="/cart" className="mt-2 block text-center text-[11px] font-bold text-maroon-800 underline underline-offset-2">
                Review cart
              </Link>
            </OrderSummary>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-cream-100/60 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-600">Before you pay</p>
              <ul className="mt-2 space-y-1.5 text-[10px] leading-relaxed text-ink-500">
                <li>• Delivery is confirmed only for verified serviceable PIN codes.</li>
                <li>• Orders are reviewed before dispatch; timing is confirmed by the store.</li>
                <li>• COD is offered only where explicitly supported.</li>
                <li>• No certifications or approvals are implied by this listing.</li>
              </ul>
              <Link to="/safety" className="mt-2.5 inline-block text-[10px] font-bold text-maroon-800 underline underline-offset-2">
                Read the full notes
              </Link>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}
