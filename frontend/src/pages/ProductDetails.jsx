import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Loader2,
  MapPin,
  PackageCheck,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import Price from '../components/Price';
import RatingStars from '../components/RatingStars';
import QuantityStepper from '../components/QuantityStepper';
import ProductCard from '../components/ProductCard';
import ComplianceNotice from '../components/ComplianceNotice';
import Reveal from '../components/Reveal';
import { PageLoader } from '../components/Loaders';
import EmptyState from '../components/EmptyState';
import usePageMeta from '../hooks/usePageMeta';
import productService from '../services/productService';
import { apiMessage, resolveImage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSystem } from '../context/SystemContext';
import { useToast } from '../context/ToastContext';
import { discountPercent, formatINR } from '../utils/format';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { config } = useSystem();
  const { push } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [pin, setPin] = useState('');
  const [pinResult, setPinResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setQuantity(1);
    setActiveImage(0);
    setPinResult(null);

    productService
      .get(slug)
      .then((data) => {
        if (cancelled) return;
        setProduct(data.product);
        setRelated(data.related || []);
      })
      .catch((apiError) => {
        if (!cancelled) setError(apiMessage(apiError, 'This product could not be found.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const jsonLd = useMemo(() => {
    if (!product) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.shortDescription || product.description,
      image: resolveImage(product.images?.[0]),
      category: product.category?.name,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.price,
        availability:
          Number(product.stock) > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
    };
  }, [product]);

  usePageMeta({
    title: product ? `${product.name} — Agniya Crackers` : 'Product — Agniya Crackers',
    description: product?.shortDescription || 'Explore the Agniya festive crackers collection.',
    image: product ? resolveImage(product.images?.[0]) : undefined,
    jsonLd,
  });

  if (loading) return <PageLoader label="Preparing this piece…" />;

  if (error || !product) {
    return (
      <section className="container-x py-16">
        <EmptyState
          icon={PackageCheck}
          title="We couldn’t find that piece"
          description={error || 'It may have been moved or is no longer part of the collection.'}
          action={
            <Link to="/catalogue" className="btn-dark btn-sm">
              Back to the catalogue
            </Link>
          }
        />
      </section>
    );
  }

  const outOfStock = Number(product.stock) <= 0;
  const lowStock = !outOfStock && Number(product.stock) <= 5;
  const maxQuantity = Math.max(1, Math.min(50, Number(product.stock) || 50));
  const images = product.images?.length ? product.images : ['/products/placeholder.svg'];
  const offer = discountPercent(product.mrp, product.price);

  const handleAdd = async (redirectToCart = false) => {
    if (outOfStock || adding) return;
    setAdding(true);
    const ok = await addItem(product, quantity);
    setAdding(false);
    if (ok && redirectToCart) navigate('/cart');
  };

  const checkPin = (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      setPinResult({ ok: false, message: 'Enter a valid 6-digit PIN code.' });
      return;
    }
    const serviceable = (config.serviceablePincodes || []).includes(pin);
    setPinResult({
      ok: serviceable,
      message: serviceable
        ? 'This PIN code is currently listed as serviceable, subject to order verification.'
        : 'This PIN code is not currently listed as serviceable. Delivery is limited to verified areas.',
    });
  };

  return (
    <>
      <section className="border-b border-ink-900/[0.06] bg-cream-100/40">
        <div className="container-x py-3.5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-400">
            <Link to="/" className="hover:text-maroon-800">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/catalogue" className="hover:text-maroon-800">
              Catalogue
            </Link>
            {product.category?.slug && (
              <>
                <ChevronRight className="h-3 w-3" />
                <Link
                  to={`/catalogue?category=${product.category.slug}`}
                  className="hover:text-maroon-800"
                >
                  {product.category.name}
                </Link>
              </>
            )}
            <ChevronRight className="h-3 w-3" />
            <span className="truncate font-semibold text-ink-700">{product.name}</span>
          </nav>
        </div>
      </section>

      <section className="container-x py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          <div>
            <div className="relative overflow-hidden rounded-3xl border border-ink-900/[0.06] bg-cream-100 shadow-card">
              <div className="aspect-square w-full">
                <img
                  src={resolveImage(images[activeImage])}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute left-4 top-4 flex flex-col gap-2">
                {offer > 0 && (
                  <span className="rounded-full bg-gold-500 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink-950 shadow-sm">
                    {offer}% off
                  </span>
                )}
                {product.bestSeller && (
                  <span className="rounded-full bg-maroon-800 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-cream-50 shadow-sm">
                    Best seller
                  </span>
                )}
                {product.festival && (
                  <span className="rounded-full bg-ink-900 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-gold-300 shadow-sm">
                    Festival edit
                  </span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                {images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      activeImage === index ? 'border-gold-500' : 'border-transparent opacity-70'
                    }`}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img src={resolveImage(image)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { icon: PackageCheck, label: 'Quality-checked' },
                { icon: ShieldAlert, label: 'Safety notes included' },
                { icon: Truck, label: 'Verified PIN codes' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-1.5 rounded-xl border border-ink-900/[0.06] bg-white px-2.5 py-2 text-[10px] font-semibold text-ink-600"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Link
              to={product.category?.slug ? `/catalogue?category=${product.category.slug}` : '/catalogue'}
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-700 hover:text-maroon-800"
            >
              {product.category?.name || 'Festive collection'}
            </Link>
            <h1 className="mt-2 text-3xl leading-tight sm:text-4xl">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.rating} count={product.reviewCount} size="lg" />
              {product.sku && (
                <span className="text-[10px] uppercase tracking-wide text-ink-400">SKU {product.sku}</span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-600">{product.shortDescription}</p>

            <div className="mt-5 rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
              <Price price={product.price} mrp={product.mrp} size="lg" showSave />
              <p className="mt-1.5 text-[11px] text-ink-400">
                {product.unit} · price inclusive of applicable taxes
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    outOfStock
                      ? 'bg-rose-50 text-rose-700'
                      : lowStock
                        ? 'bg-gold-50 text-gold-800'
                        : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      outOfStock ? 'bg-rose-500' : lowStock ? 'bg-gold-500' : 'bg-emerald-500'
                    }`}
                  />
                  {outOfStock
                    ? 'Out of stock'
                    : lowStock
                      ? `Only ${product.stock} left`
                      : 'In stock'}
                </span>
                <span className="text-[11px] text-ink-400">Sold as {product.unit}</span>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <QuantityStepper
                  value={quantity}
                  onChange={setQuantity}
                  min={1}
                  max={maxQuantity}
                  disabled={outOfStock}
                />
                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  disabled={outOfStock || adding}
                  className="btn-dark flex-1"
                >
                  {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-4 w-4" />}
                  Add to cart
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  disabled={outOfStock || adding}
                  className="btn-gold flex-1"
                >
                  Buy now
                </button>
              </div>

              <div className="mt-4 border-t border-dashed border-ink-900/10 pt-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                  <MapPin className="h-3.5 w-3.5 text-gold-600" /> Check delivery eligibility
                </p>
                <form onSubmit={checkPin} className="mt-2 flex gap-2">
                  <input
                    value={pin}
                    onChange={(event) => {
                      setPin(event.target.value.replace(/\D/g, '').slice(0, 6));
                      setPinResult(null);
                    }}
                    inputMode="numeric"
                    placeholder="Enter PIN code"
                    aria-label="PIN code"
                    className="input h-10 flex-1 py-2 text-sm"
                  />
                  <button type="submit" className="btn-outline btn-sm shrink-0">
                    Check
                  </button>
                </form>
                {pinResult && (
                  <p
                    className={`mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed ${
                      pinResult.ok ? 'text-emerald-700' : 'text-maroon-700'
                    }`}
                  >
                    {pinResult.ok ? (
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    {pinResult.message}
                  </p>
                )}
              </div>
            </div>

            <ComplianceNotice className="mt-4" compact={!config.purchasingEnabled ? false : true} />

            {!user && (
              <p className="mt-3 text-[11px] text-ink-400">
                <Link to="/login" className="font-bold text-maroon-800 underline underline-offset-2">
                  Sign in
                </Link>{' '}
                to apply coupons and save your cart across devices.
              </p>
            )}

            <div className="mt-6 space-y-2">
              <details open className="group rounded-xl border border-ink-900/[0.07] bg-white">
                <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-ink-800">
                  About this piece
                </summary>
                <p className="border-t border-ink-900/[0.06] px-4 py-3 text-xs leading-relaxed text-ink-600">
                  {product.description}
                </p>
              </details>

              <details className="group rounded-xl border border-ink-900/[0.07] bg-white">
                <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-ink-800">
                  Safety instructions
                </summary>
                <div className="border-t border-ink-900/[0.06] px-4 py-3 text-xs leading-relaxed text-ink-600">
                  <p>
                    {product.safetyNotes ||
                      'Use outdoors on a clear, open surface away from buildings, vehicles and flammable material. Keep children and pets at a safe distance, light one item at a time and keep water nearby. Follow all applicable local rules and the instructions printed on the pack.'}
                  </p>
                  <Link
                    to="/safety#safety"
                    className="mt-2 inline-flex items-center gap-1 font-bold text-maroon-800"
                  >
                    Full safety guidance <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </details>

              <details className="group rounded-xl border border-ink-900/[0.07] bg-white">
                <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-ink-800">
                  Delivery &amp; eligibility
                </summary>
                <div className="border-t border-ink-900/[0.06] px-4 py-3 text-xs leading-relaxed text-ink-600">
                  <p>
                    Dispatch uses verified partners and is limited to serviceable PIN codes where
                    carrier and local permissions are in place. Purchases are limited to customers who
                    are legally eligible to buy fireworks. Delivery estimates are confirmed after
                    order review.
                  </p>
                  <Link to="/safety#delivery" className="mt-2 inline-flex items-center gap-1 font-bold text-maroon-800">
                    Delivery details <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </details>
            </div>

            {product.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-cream-100/50">
          <div className="container-x">
            <Reveal>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow">You may also like</p>
                  <h2 className="mt-2 text-2xl sm:text-3xl">More from this collection</h2>
                </div>
                <Link to={`/catalogue?category=${product.category?.slug || ''}`} className="link-arrow">
                  View collection <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {related.map((item, index) => (
                <Reveal key={item._id} delay={index * 60}>
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="container-x py-8">
        <Link to="/catalogue" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-500 hover:text-maroon-800">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to the catalogue
        </Link>
        <p className="mt-2 text-[10px] text-ink-400">
          Product imagery is illustrative. Always read the physical pack and follow local rules. This
          listing is not a safety certification.
        </p>
      </div>
    </>
  );
}
