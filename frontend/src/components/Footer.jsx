import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import Logo from './Logo';

const shopLinks = [
  { label: 'Flower Pots', to: '/catalogue?category=flower-pots' },
  { label: 'Sparklers', to: '/catalogue?category=sparklers' },
  { label: 'Ground Chakkars', to: '/catalogue?category=ground-chakkars' },
  { label: 'Rockets', to: '/catalogue?category=rockets' },
  { label: 'Gift Boxes', to: '/catalogue?category=gift-boxes' },
  { label: 'Family Packs', to: '/catalogue?category=family-packs' },
];

const helpLinks = [
  { label: 'Track your order', to: '/track' },
  { label: 'My account', to: '/account' },
  { label: 'Order history', to: '/account/orders' },
  { label: 'Safety instructions', to: '/safety#safety' },
  { label: 'Delivery & service areas', to: '/safety#delivery' },
];

const legalLinks = [
  { label: 'Licensing & eligibility', to: '/safety#licensing' },
  { label: 'Purchase eligibility', to: '/safety#eligibility' },
  { label: 'Terms of use', to: '/safety#terms' },
  { label: 'Privacy notice', to: '/safety#privacy' },
  { label: 'Payments & refunds', to: '/safety#payments' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink-950 text-cream-200/70">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-maroon-700/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl" />

      <div className="container-x relative py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.8fr_0.8fr_0.9fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-xs leading-relaxed text-cream-200/55">
              A considered Diwali collection of flower pots, sparklers, chakkars, rockets, fountains,
              fancy crackers and keepsake gift boxes — chosen for the moments that bring families
              together.
            </p>

            <div className="mt-5 space-y-2 text-xs">
              <a
                href="mailto:hello@agniya.example"
                className="flex items-center gap-2 transition hover:text-gold-300"
              >
                <Mail className="h-3.5 w-3.5 text-gold-500" /> hello@agniya.example
              </a>
              <a href="tel:+919000000000" className="flex items-center gap-2 transition hover:text-gold-300">
                <Phone className="h-3.5 w-3.5 text-gold-500" /> +91 90000 00000
              </a>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-500" />
                Chennai, Tamil Nadu, India
              </p>
            </div>

            <div className="mt-5 flex items-center gap-2">
              {[
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Facebook, label: 'Facebook' },
                { Icon: Youtube, label: 'YouTube' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href={`https://www.${label.toLowerCase()}.com`}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-cream-100/10 text-cream-200/60 transition hover:border-gold-500/60 hover:text-gold-300"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream-100">Shop</p>
            <ul className="mt-4 space-y-2.5 text-xs">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="transition hover:text-gold-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream-100">Help</p>
            <ul className="mt-4 space-y-2.5 text-xs">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="transition hover:text-gold-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cream-100">
              Legal &amp; compliance
            </p>
            <ul className="mt-4 space-y-2.5 text-xs">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="transition hover:text-gold-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-gold-500/20 bg-white/[0.03] p-4 sm:p-5">
          <p className="text-[11px] leading-relaxed text-cream-200/50">
            <span className="font-bold text-gold-300">Important:</span> Fireworks are a regulated
            product category. Purchases are limited to legally eligible customers and delivery is
            available only to verified PIN codes where transport and local permissions are in place.
            Online ordering and payments remain disabled until the business&apos;s applicable
            explosives and fireworks licensing has been verified. Product information shown is
            catalogue information, not a safety certification.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-cream-100/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-cream-200/40">
            © {year} Agniya Crackers. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-200/35">
              Secure payments
            </span>
            {['UPI', 'Cards via gateway', 'Netbanking', 'COD where supported'].map((method) => (
              <span
                key={method}
                className="rounded-md border border-cream-100/10 px-2 py-1 text-[9px] font-semibold text-cream-200/50"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
