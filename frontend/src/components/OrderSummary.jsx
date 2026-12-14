import { Link } from 'react-router-dom';
import { ArrowRight, Tag, Truck } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function OrderSummary({
  pricing = {},
  coupon = null,
  title = 'Order summary',
  children,
  action,
  className = '',
  compact = false,
}) {
  const subtotal = Number(pricing.subtotal || 0);
  const discount = Number(pricing.discount || 0);
  const deliveryFee = Number(pricing.deliveryFee || 0);
  const total = Number(pricing.total || 0);
  const threshold = Number(pricing.freeDeliveryThreshold || 0);
  const amountToFreeDelivery = Number(pricing.amountToFreeDelivery || 0);

  return (
    <aside
      className={`rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6 ${className}`}
    >
      <h2 className="font-display text-xl text-ink-900">{title}</h2>

      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-ink-500">Subtotal</dt>
          <dd className="font-semibold tabular-nums text-ink-900">{formatINR(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between text-emerald-700">
            <dt className="flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5" />
              Coupon {coupon?.code ? `(${coupon.code})` : ''}
            </dt>
            <dd className="font-semibold tabular-nums">−{formatINR(discount)}</dd>
          </div>
        )}
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-ink-500">
            <Truck className="h-3.5 w-3.5" />
            Delivery
          </dt>
          <dd className="font-semibold tabular-nums text-ink-900">
            {subtotal === 0 ? '—' : deliveryFee > 0 ? formatINR(deliveryFee) : 'Free'}
          </dd>
        </div>
      </dl>

      {subtotal > 0 && threshold > 0 && amountToFreeDelivery > 0 && (
        <p className="mt-3 rounded-xl bg-cream-100 px-3 py-2 text-[11px] leading-relaxed text-ink-500">
          Add {formatINR(amountToFreeDelivery)} more for complimentary delivery.
        </p>
      )}

      <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-ink-900/15 pt-4">
        <span className="text-sm font-bold text-ink-900">Total</span>
        <span className="font-display text-2xl font-semibold tabular-nums text-ink-900">
          {formatINR(total)}
        </span>
      </div>

      {!compact && (
        <p className="mt-2 text-[10px] leading-relaxed text-ink-400">
          Inclusive of applicable taxes and delivery. Final eligibility is confirmed at checkout for
          your PIN code.
        </p>
      )}

      {children && <div className="mt-4">{children}</div>}

      {action && (
        <Link to={action.to} className={`${action.className || 'btn-gold'} mt-4 w-full`}>
          {action.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </aside>
  );
}
