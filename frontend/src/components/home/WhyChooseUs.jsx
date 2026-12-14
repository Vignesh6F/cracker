import { BadgeCheck, MousePointerClick, ShieldCheck, Truck } from 'lucide-react';
import Reveal from '../Reveal';

const features = [
  {
    icon: BadgeCheck,
    title: 'Quality-checked products',
    text: 'Every listing is reviewed before it goes live, and orders are packed with care before dispatch.',
  },
  {
    icon: MousePointerClick,
    title: 'Easy online ordering',
    text: 'Browse by collection, build a cart and check out in a few simple steps on any device.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure payments',
    text: 'Pay by UPI or a compliant payment gateway. Card details are never collected or stored on our servers.',
  },
  {
    icon: Truck,
    title: 'Reliable delivery',
    text: 'Dispatch with verified partners, subject to service availability in your PIN code and local rules.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="section">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-12 shadow-lift sm:px-10 lg:px-14 lg:py-16">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-gold-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-maroon-600/25 blur-3xl" />
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />

            <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              <div>
                <p className="eyebrow text-gold-300">
                  <span className="inline-block h-px w-6 bg-current opacity-60" />
                  Why Agniya
                </p>
                <h2 className="mt-3 text-3xl leading-tight text-cream-50 sm:text-4xl">
                  Considered from the first spark to the{' '}
                  <span className="italic text-gold-300">last.</span>
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-cream-200/60">
                  A calm, uncomplicated way to prepare for the festival — clear product details,
                  honest pricing and a checkout that only opens when it is legally and operationally
                  ready.
                </p>
                <div className="mt-6 inline-flex items-start gap-2.5 rounded-xl border border-gold-500/20 bg-white/[0.04] px-4 py-3 text-[11px] leading-relaxed text-cream-200/60">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  Ordering is restricted to verified serviceable PIN codes and legally eligible
                  customers.
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {features.map(({ icon: Icon, title, text }) => (
                  <div
                    key={title}
                    className="group rounded-2xl border border-cream-100/10 bg-white/[0.04] p-5 transition-colors duration-300 hover:border-gold-500/35 hover:bg-white/[0.06]"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/25 bg-gold-500/10 text-gold-300">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <h3 className="mt-4 font-sans text-[13px] font-bold tracking-wide text-cream-50">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-cream-200/55">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
