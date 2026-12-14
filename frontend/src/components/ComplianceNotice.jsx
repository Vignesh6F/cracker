import { Link } from 'react-router-dom';
import { ArrowRight, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useSystem } from '../context/SystemContext';

export default function ComplianceNotice({ compact = false, className = '' }) {
  const { config } = useSystem();

  if (config.purchasingEnabled) {
    return (
      <div
        className={`flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 ${className}`}
      >
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <div className="text-xs leading-relaxed text-emerald-900">
          <p className="font-bold">Online ordering is open</p>
          {!compact && (
            <p className="mt-1 text-emerald-800/90">
              Deliveries are accepted only for verified PIN codes where carrier and local
              permissions are in place. Purchases are limited to legally eligible customers.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-gold-300/70 bg-gold-50 p-4 sm:p-5 ${className}`}
      role="note"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/70 text-gold-700">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold text-gold-900">
            Online ordering is paused pending regulatory verification
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gold-800/90">{config.orderingMessage}</p>
          {!compact && (
            <p className="mt-1.5 text-xs leading-relaxed text-gold-800/80">
              You can still browse, compare and save your cart. Checkout and payments are disabled
              until the business&apos;s legal eligibility and delivery permissions are confirmed.
            </p>
          )}
          <Link
            to="/safety"
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-gold-900 underline decoration-gold-500/50 underline-offset-4 transition hover:text-maroon-800"
          >
            Read the safety &amp; compliance notes
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
