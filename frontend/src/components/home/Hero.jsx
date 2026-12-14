import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ShieldCheck, Sparkles } from 'lucide-react';
import HeroVisual from './HeroVisual';

const marqueeItems = [
  'Flower Pots',
  'Sparklers',
  'Ground Chakkars',
  'Rockets',
  'Fountains',
  'Fancy Crackers',
  'Gift Boxes',
  'Family Celebration Packs',
];

export default function Hero() {
  return (
    <section className="festive-canvas relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-navy-glow" />
      <div className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-maroon-700/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />

      <div className="container-x relative grid gap-8 pb-12 pt-12 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-4 lg:pb-16 lg:pt-16">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-white/[0.05] px-3.5 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-gold-300 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            The Diwali 2026 collection
          </span>

          <h1 className="mt-5 text-[2.55rem] leading-[1.04] text-cream-50 sm:text-6xl lg:text-[4.15rem]">
            Celebrate Every{' '}
            <span className="whitespace-nowrap">
              Moment with a <span className="gold-text italic">Spark</span>
            </span>{' '}
            of Happiness!
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream-200/70 sm:text-base">
            Explore our collection of festive crackers and make every celebration memorable.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/catalogue" className="btn-gold group">
              Shop Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#collections" className="btn-outline-light group">
              Explore Collections
              <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11px] font-medium text-cream-200/55">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-400" /> Quality-checked catalogue
            </span>
            <span className="hidden h-3 w-px bg-cream-100/15 sm:block" />
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-400" /> Secure UPI &amp; gateway payments
            </span>
            <span className="hidden h-3 w-px bg-cream-100/15 sm:block" />
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-400" /> Serviceable PIN codes only
            </span>
          </div>

          <dl className="mt-9 grid max-w-md grid-cols-3 gap-3 border-t border-cream-100/10 pt-6">
            {[
              ['8', 'Curated collections'],
              ['16', 'Festive pieces'],
              ['₹99', 'Starting price'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-display text-2xl text-gold-300">{value}</dt>
                <dd className="mt-1 text-[10px] uppercase tracking-[0.14em] text-cream-200/45">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <HeroVisual />
      </div>

      <div className="relative border-y border-gold-500/15 bg-ink-950/40">
        <div className="flex overflow-hidden py-3.5">
          <div className="flex w-max shrink-0 animate-marquee items-center gap-8 pr-8">
            {[...marqueeItems, ...marqueeItems].map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="flex shrink-0 items-center gap-8 text-[10px] font-semibold uppercase tracking-[0.24em] text-cream-200/50"
              >
                {item}
                <span className="text-gold-500/70">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
