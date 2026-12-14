import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveImage } from '../services/api';
import { cx, discountPercent, formatINR } from '../utils/format';
import Price from './Price';
import RatingStars from './RatingStars';

export default function ProductCard({ product, className = '' }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const offer = discountPercent(product.mrp, product.price);
  const outOfStock = Number(product.stock) <= 0;
  const lowStock = !outOfStock && Number(product.stock) <= 5;
  const image = resolveImage(product.images?.[0]);
  const categoryName = product.category?.name || 'Festive collection';

  const handleAdd = async () => {
    if (outOfStock || adding) return;
    setAdding(true);
    await addItem(product, 1);
    setAdding(false);
  };

  return (
    <article
      className={cx(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-lift',
        className
      )}
    >
      <Link
        to={`/product/${product.slug}`}
        className="relative block overflow-hidden bg-cream-100"
        aria-label={`View ${product.name}`}
      >
        <div className="aspect-[4/3.6] w-full sm:aspect-square">
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="img-zoom h-full w-full object-cover"
          />
        </div>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {offer > 0 && (
            <span className="rounded-full bg-gold-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink-950 shadow-sm">
              {offer}% off
            </span>
          )}
          {product.bestSeller && (
            <span className="rounded-full bg-maroon-800 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-cream-100 shadow-sm">
              Best seller
            </span>
          )}
          {product.festival && !product.bestSeller && (
            <span className="rounded-full bg-ink-900/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-gold-300 shadow-sm">
              Festival edit
            </span>
          )}
        </div>
        {outOfStock && (
          <div className="absolute inset-0 grid place-items-center bg-ink-950/45 backdrop-blur-[1px]">
            <span className="rounded-full border border-cream-100/30 bg-ink-950/70 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cream-100">
              Out of stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-700">
          {categoryName}
        </p>
        <h3 className="mt-1.5 font-display text-[17px] leading-snug sm:text-lg">
          <Link
            to={`/product/${product.slug}`}
            className="line-clamp-2 transition-colors hover:text-maroon-800"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500">
          {product.shortDescription || product.unit}
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <RatingStars rating={product.rating} count={product.reviewCount} />
          {lowStock && (
            <span className="text-[10px] font-bold uppercase tracking-wide text-maroon-700">
              Only {product.stock} left
            </span>
          )}
        </div>

        <div className="mt-3 border-t border-dashed border-ink-900/10 pt-3">
          <Price price={product.price} mrp={product.mrp} />
          {offer > 0 && (
            <p className="mt-1 text-[11px] font-medium text-emerald-700">
              You save {formatINR(Number(product.mrp) - Number(product.price))}
            </p>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock || adding}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-ink-900 px-3 py-2.5 text-[11px] font-bold uppercase tracking-wide text-cream-50 transition hover:bg-gold-500 hover:text-ink-950 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {adding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShoppingBag className="h-3.5 w-3.5" />
            )}
            Add to cart
          </button>
          <Link
            to={`/product/${product.slug}`}
            className="inline-flex items-center justify-center gap-1 rounded-full border border-ink-900/15 px-3 py-2.5 text-[11px] font-bold uppercase tracking-wide text-ink-700 transition hover:border-gold-500 hover:bg-gold-50 hover:text-ink-900"
          >
            Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
