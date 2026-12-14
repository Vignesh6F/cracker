import { Link } from 'react-router-dom';
import { ArrowRight, Check, Gift, Sparkles } from 'lucide-react';
import Reveal from '../Reveal';

const highlights = [
  'Curated gift boxes with a keepsake finish',
  'Family packs that cover the whole evening',
  'Quiet fountains and grand finales side by side',
];

export default function FestivalCollection() {
  return (
    <section className="section bg-cream-50">
      <div className="container-x">
        <Reveal>
          <div className="grid overflow-hidden rounded-[2rem] border border-gold-500/25 bg-cream-100 shadow-card lg:grid-cols-[1.02fr_0.98fr]">
            <div className="relative min-h-[340px] overflow-hidden bg-ink-900 lg:min-h-[520px]">
              <img
                src="/products/grand-festive-family-pack.svg"
                alt="Grand Festive Family Pack illustration"
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
              <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-ink-950/55 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-gold-300 backdrop-blur">
                <Sparkles className="h-3 w-3" /> Festival edit
              </div>
              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-cream-100/15 bg-ink-950/70 p-4 backdrop-blur-md">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-gold-300">
                  The grand finale
                </p>
                <p className="mt-1 font-display text-lg text-cream-50">Grand Festive Family Pack</p>
                <p className="mt-0.5 text-[11px] text-cream-200/60">
                  <span className="font-bold text-cream-100">₹3,749</span>{' '}
                  <span className="line-through">₹5,200</span> · save ₹1,451
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
              <p className="eyebrow">Diwali 2026</p>
              <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                The festival collection, thoughtfully <span className="italic text-maroon-800">put together.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-500">
                Gifting is part of the festival. Our curated boxes and family packs bring the
                collection together in one considered package — ready to hand over, easy to store, and
                simple to plan an evening around.
              </p>

              <ul className="mt-6 space-y-2.5">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs text-ink-600">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-700">
                      <Check className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-2.5">
                <Link to="/catalogue?festival=true" className="btn-dark group">
                  <Sparkles className="h-4 w-4 text-gold-400" />
                  Shop the festival edit
                </Link>
                <Link to="/catalogue?category=gift-boxes" className="btn-outline group">
                  <Gift className="h-4 w-4 text-gold-700" />
                  Gift boxes
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <p className="mt-5 text-[10px] leading-relaxed text-ink-400">
                Gift boxes contain assorted crackers. Contents are listed on each product page.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
