import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import Logo from './Logo';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <section className="container-x py-10 sm:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-ink-900/[0.07] bg-white shadow-lift lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-ink-950 p-8 lg:flex lg:flex-col lg:justify-between lg:p-10">
          <div className="pointer-events-none absolute inset-0 bg-navy-glow" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-maroon-700/30 blur-3xl" />
          <div className="relative">
            <Logo light />
            <h2 className="mt-10 max-w-xs text-3xl leading-tight text-cream-50">
              A little more <span className="gold-text italic">sparkle</span> in every celebration.
            </h2>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-cream-200/55">
              Save your cart, keep track of orders and check out faster with saved delivery
              addresses.
            </p>
          </div>
          <div className="relative space-y-3">
            {[
              'Your cart is saved across devices',
              'Order updates and tracking in one place',
              'Secure sign-in — we never store card details',
            ].map((item) => (
              <p key={item} className="flex items-start gap-2 text-[11px] text-cream-200/60">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                {item}
              </p>
            ))}
          </div>
        </div>

        <div className="p-6 sm:p-9 lg:p-11">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo compact />
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-gold-700">
              <Sparkles className="h-3.5 w-3.5" /> Agniya
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-ink-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 border-t border-ink-900/10 pt-5 text-xs text-ink-500">{footer}</div>}
          <p className="mt-6 text-[10px] leading-relaxed text-ink-400">
            By continuing you agree to our{' '}
            <Link to="/safety#terms" className="underline underline-offset-2 hover:text-maroon-800">
              terms
            </Link>{' '}
            and{' '}
            <Link to="/safety#privacy" className="underline underline-offset-2 hover:text-maroon-800">
              privacy notice
            </Link>
            . Fireworks purchases are limited to legally eligible customers.
          </p>
        </div>
      </div>
    </section>
  );
}
