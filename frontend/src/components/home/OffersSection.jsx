import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, TicketPercent } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard } from '../../utils/clipboard';
import { formatINR } from '../../utils/format';
import Reveal from '../Reveal';

export default function OffersSection({ coupons = [], loading = false }) {
  const [copied, setCopied] = useState('');
  const { push } = useToast();

  const handleCopy = async (code) => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(code);
      push(`Coupon ${code} copied.`);
      setTimeout(() => setCopied(''), 2200);
    } else {
      push('Could not copy — please select the code manually.', 'info');
    }
  };

  return (
    <section className="section paper">
      <div className="container-x">
        <Reveal>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Special offers</p>
              <h2 className="mt-3 text-3xl leading-[1.12] sm:text-4xl lg:text-[2.75rem]">
                A little extra <span className="italic text-maroon-800">sparkle</span> on your order.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-500 sm:text-base">
                Apply a code at the cart. One coupon per order, subject to the minimum order value and
                availability.
              </p>
            </div>
            <Link to="/catalogue?sort=discount" className="link-arrow group shrink-0">
              Shop discounted pieces
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="skeleton h-[196px] rounded-2xl" />
              ))
            : coupons.map((coupon, index) => (
                <Reveal key={coupon.code} delay={index * 70}>
                  <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gold-500/25 bg-white p-5 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-lift sm:p-6">
                    <span className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold-500/10 blur-2xl" />
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-full border border-gold-500/30 bg-gold-50 text-gold-700">
                        <TicketPercent className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-maroon-800 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-cream-50">
                        {coupon.type === 'percent'
                          ? `${coupon.value}% off`
                          : `${formatINR(coupon.value)} off`}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-l text-ink-900">{coupon.description}</h3>
                    <p className="mt-2 text-[11px] text-ink-400">
                      {coupon.minOrder > 0
                        ? `Minimum order ${formatINR(coupon.minOrder)}`
                        : 'No minimum order'}
                      {coupon.maxDiscount > 0
                        ? ` · Maximum ${formatINR(coupon.maxDiscount)} off`
                        : ''}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-ink-900/15 pt-4">
                      <div className="rounded-lg border border-dashed border-gold-500/60 bg-gold-50 px-3 py-1.5">
                        <span className="font-mono text-sm font-bold tracking-[0.12em] text-gold-900">
                          {coupon.code}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.code)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-ink-600 transition hover:border-gold-500 hover:text-ink-900"
                      >
                        {copied === coupon.code ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy code
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </Reveal>
              ))}

          <Reveal delay={coupons.length * 70}>
            <Link
              to="/catalogue?sort=discount"
              className="group flex h-full min-h-[196px] flex-col justify-between overflow-hidden rounded-2xl bg-ink-900 p-6 text-cream-100 transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
            >
              <div>
                <p className="eyebrow text-gold-300">The full edit</p>
                <h3 className="mt-3 font-display text-2xl leading-tight text-cream-50">
                  Every offer, every piece, one place.
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-cream-200/60">
                  Browse the catalogue sorted by the biggest seasonal savings.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-gold-300">
                Explore the sale
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
