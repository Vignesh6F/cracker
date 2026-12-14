import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BadgeIndianRupee,
  CheckCircle2,
  FileText,
  Flame,
  LockKeyhole,
  MapPin,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Truck,
  UserCheck,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import usePageMeta from '../hooks/usePageMeta';
import { useSystem } from '../context/SystemContext';

const sections = [
  { id: 'safety', label: 'Safety instructions', icon: Flame },
  { id: 'delivery', label: 'Delivery & service areas', icon: Truck },
  { id: 'licensing', label: 'Licensing', icon: Scale },
  { id: 'eligibility', label: 'Purchase eligibility', icon: UserCheck },
  { id: 'payments', label: 'Payments & refunds', icon: BadgeIndianRupee },
  { id: 'terms', label: 'Terms of use', icon: FileText },
  { id: 'privacy', label: 'Privacy notice', icon: LockKeyhole },
];

function Section({ id, icon: Icon, title, children }) {
  return (
    <section id={id} className="scroll-mt-28 rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-100 text-gold-700">
          <Icon className="h-4 w-4" />
        </span>
        <h2 className="text-xl sm:text-2xl">{title}</h2>
      </div>
      <div className="mt-4 space-y-3 text-xs leading-relaxed text-ink-600 sm:text-[13px]">{children}</div>
    </section>
  );
}

export default function Compliance() {
  const { config } = useSystem();

  usePageMeta({
    title: 'Safety, licensing & legal — Agniya Crackers',
    description:
      'Safety instructions, delivery serviceability, licensing status, purchase eligibility, payment terms and privacy information for Agniya Crackers.',
  });

  return (
    <>
      <PageHero
        tone="dark"
        eyebrow="Safety, licensing & legal"
        title={
          <>
            Celebration should always be <span className="italic text-gold-300">safe and legal.</span>
          </>
        }
        description="Fireworks are a regulated product category. This page sets out our safety guidance, serviceability limits, licensing position and the terms that apply to this storefront."
        crumbs={[{ label: 'Safety & legal' }]}
      >
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-gold-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            {config.purchasingEnabled ? 'Ordering open for verified PIN codes' : 'Checkout currently paused'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cream-100/15 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-cream-200/70">
            Last reviewed December 2026
          </span>
        </div>
      </PageHero>

      <section className="container-x py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-ink-900/[0.07] bg-white p-3 shadow-card">
              <p className="px-2 pb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-ink-400">
                On this page
              </p>
              <nav className="space-y-0.5" aria-label="Legal sections">
                {sections.map(({ id, label, icon: Icon }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-[11px] font-semibold text-ink-600 transition hover:bg-cream-100 hover:text-ink-900"
                  >
                    <Icon className="h-3.5 w-3.5 text-gold-600" />
                    {label}
                  </a>
                ))}
              </nav>
              <div className="mt-2 border-t border-ink-900/10 p-2 pb-0">
                <p className="text-[9px] leading-relaxed text-ink-400">
                  This page is site policy, not legal advice. Consult the applicable authorities for
                  current local requirements.
                </p>
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar lg:hidden">
              {sections.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="shrink-0 rounded-full border border-ink-900/10 bg-white px-3 py-1.5 text-[10px] font-bold text-ink-600"
                >
                  {label}
                </a>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-gold-300/70 bg-gold-50 p-4 sm:p-5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
              <div className="text-xs leading-relaxed text-gold-900">
                <p className="font-bold">Regulatory verification is a hard gate</p>
                <p className="mt-1 text-gold-800/90">
                  Online ordering and payments remain disabled until the business’s applicable Indian
                  explosives and fireworks licensing, storage, transport and local permissions are
                  verified, and the store team has enabled ordering. You can always browse the catalogue
                  and build a cart.
                </p>
                <p className="mt-1.5 text-gold-800/80">
                  No certification, government approval, licence number or nationwide delivery promise
                  is claimed on this site.
                </p>
              </div>
            </div>

            <Section id="safety" icon={Flame} title="Safety instructions">
              <p>
                Fireworks are not toys. Only responsible adults should handle and light them. Ensure
                everyone nearby understands and follows these basic rules, and always follow the
                instructions printed on the physical pack in addition to this guidance.
              </p>
              <ul className="space-y-2">
                {[
                  'Use fireworks outdoors only, in a clear open area away from buildings, vehicles, trees, dry grass and flammable materials.',
                  'Place items on a stable, flat, non-flammable surface. Never light them in your hand except for sparklers, and never point anything at people, animals or property.',
                  'Light one item at a time using an incense stick or safety lighter. Keep hair and loose clothing away from the flame.',
                  'Keep children, pets and spectators at a safe distance. Never allow unsupervised use by children.',
                  'Do not re-light a firework that has failed to ignite. Wait, then soak it in water before disposal.',
                  'Keep a bucket of water or sand nearby. In case of a burn, cool the area with clean running water and seek medical help.',
                  'Avoid use in strong winds or dry conditions, and follow any local police, fire service or municipal restrictions.',
                  'Store unused items in a cool, dry place away from heat, sparks and children. Do not carry fireworks in hand luggage or on public transport.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="rounded-xl bg-cream-100 p-3 text-[11px] text-ink-500">
                Product images and descriptions on this site are catalogue information, not a safety
                certification. Always read the physical pack and follow local rules.
              </p>
            </Section>

            <Section id="delivery" icon={Truck} title="Delivery & service areas">
              <p>
                Fireworks are a regulated category with restrictions on storage and transport. We do not
                promise nationwide delivery. Orders are accepted only for PIN codes that the business has
                listed as serviceable after verifying carrier and local permissions.
              </p>
              <div className="rounded-xl border border-ink-900/10 bg-cream-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wide text-ink-500">
                  PIN codes currently listed as serviceable
                </p>
                {config.serviceablePincodes?.length ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {config.serviceablePincodes.map((pin) => (
                      <span
                        key={pin}
                        className="rounded-md border border-gold-500/40 bg-white px-2 py-1 font-mono text-[11px] font-bold text-gold-900"
                      >
                        {pin}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs font-semibold text-maroon-700">
                    No PIN codes are currently configured for delivery.
                  </p>
                )}
              </div>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Checkout will not complete for a PIN code that is not listed, even if an address is
                  saved.
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Orders are reviewed before dispatch. Eligibility and serviceability are confirmed
                  before the order is accepted.
                </li>
                <li className="flex items-start gap-2">
                  <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Delivery timelines shown by carriers are estimates, not guarantees. Weather, local
                  restrictions and transport permissions can affect dispatch.
                </li>
              </ul>
              <p>
                If an order cannot be fulfilled because a permission or serviceability check fails, the
                store will contact you and any captured payment will be refunded through the original
                payment method.
              </p>
            </Section>

            <Section id="licensing" icon={Scale} title="Licensing position">
              <p>
                The sale, storage and transport of fireworks in India are regulated. Before any live sale,
                a business must hold the applicable licences and permissions and comply with local rules.
                This storefront therefore treats licensing as a hard prerequisite rather than a marketing
                claim.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  {
                    done: config.legalEligibilityVerified,
                    label: 'Licensing & permissions verified',
                    note: 'Set only after the business’s legal, storage, transport and local reviews are complete.',
                  },
                  {
                    done: config.adminEnabled,
                    label: 'Store ordering switch enabled',
                    note: 'The admin can enable ordering only when the environment verification flag is true.',
                  },
                  {
                    done: config.serviceablePincodes?.length > 0,
                    label: 'Serviceable PIN codes configured',
                    note: 'Delivery is restricted to PIN codes with verified permissions.',
                  },
                  {
                    done: config.purchasingEnabled,
                    label: 'Checkout & payments open',
                    note: 'Both the environment flag and the admin switch must be true.',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-xl border p-3 ${
                      item.done ? 'border-emerald-200 bg-emerald-50' : 'border-gold-300/60 bg-gold-50'
                    }`}
                  >
                    <p
                      className={`flex items-center gap-1.5 text-[11px] font-bold ${
                        item.done ? 'text-emerald-800' : 'text-gold-900'
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {item.label}
                    </p>
                    <p className={`mt-1 text-[10px] leading-relaxed ${item.done ? 'text-emerald-700/80' : 'text-gold-800/80'}`}>
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>
              <p className="rounded-xl bg-cream-100 p-3 text-[11px] text-ink-500">
                We do not display a licence number or claim government approval on this site because no
                such verification is being represented here. Customers should independently satisfy
                themselves of local requirements.
              </p>
            </Section>

            <Section id="eligibility" icon={UserCheck} title="Purchase eligibility">
              <p>
                By placing an order, you confirm that you are legally eligible to purchase fireworks
                under the laws and local rules that apply to you, and that you will use them lawfully and
                safely.
              </p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Purchases are intended for adults who are legally permitted to buy fireworks. Do not
                  order on behalf of anyone who is not eligible.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  You are responsible for complying with local restrictions, including any bans, time
                  limits, designated areas or quantity limits.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Resale or redistribution requires the appropriate licences. Products are sold for
                  personal celebration use only.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  The store may decline or cancel an order if eligibility, serviceability or payment
                  cannot be verified, with any captured amount refunded.
                </li>
              </ul>
              <p>
                If you are unsure whether you may legally purchase or use fireworks where you live, check
                with your local authorities before ordering.
              </p>
            </Section>

            <Section id="payments" icon={BadgeIndianRupee} title="Payments & refunds">
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  UPI and card/netbanking payments are processed through a compliant payment gateway.
                  Card details are entered on the gateway and are never collected or stored on our
                  servers.
                </li>
                <li className="flex items-start gap-2">
                  <BadgeIndianRupee className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Cash on delivery is offered only if explicitly enabled and supported for your PIN code.
                  It is not a default option.
                </li>
                <li className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  In this environment, payment may run in a clearly labelled sandbox mode for testing. No
                  money is processed in sandbox mode.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  Orders can be cancelled online until they are packed. Once shipped, cancellation is not
                  available online — contact the store.
                </li>
              </ul>
              <p>
                If a paid order is cancelled, the refund is initiated to the original payment method.
                Bank processing timelines vary and are outside the store’s control. In sandbox mode no
                money is captured, so no real refund is due.
              </p>
              <p>
                Prices displayed are catalogue prices. Delivery fees and any coupon discounts are shown
                clearly in the cart and at checkout before an order is placed.
              </p>
            </Section>

            <Section id="terms" icon={FileText} title="Terms of use">
              <p>
                This site is a demonstration storefront for a premium festive crackers catalogue. Content
                is provided for information and demonstration. Nothing on this site is legal advice or a
                representation of regulatory approval.
              </p>
              <ul className="space-y-2">
                <li>
                  <strong className="text-ink-800">Orders are subject to acceptance.</strong> Placing an
                  order is a request to purchase. The store may decline or cancel an order where
                  eligibility, serviceability, stock, pricing or permission checks fail.
                </li>
                <li>
                  <strong className="text-ink-800">Catalogue accuracy.</strong> We aim to keep product
                  details, images, prices and stock accurate, but errors can occur. Images are
                  illustrative. Where an error affects your order, the store will contact you before
                  proceeding.
                </li>
                <li>
                  <strong className="text-ink-800">Stock and availability.</strong> Stock is reserved when
                  an order is placed. If an item cannot be fulfilled, the order or item may be cancelled
                  and any captured amount refunded.
                </li>
                <li>
                  <strong className="text-ink-800">Acceptable use.</strong> Do not misuse the site, attempt
                  unauthorised access, scrape content at scale or use the storefront for unlawful
                  purposes.
                </li>
                <li>
                  <strong className="text-ink-800">Liability.</strong> To the extent permitted by law, the
                  store is not liable for misuse of products, failure to follow safety instructions or
                  local rules, or for indirect losses. Nothing in these terms limits rights that cannot be
                  limited by law.
                </li>
                <li>
                  <strong className="text-ink-800">Governing law.</strong> These terms are intended to be
                  governed by the laws of India, with courts in Tamil Nadu having jurisdiction, subject to
                  any mandatory consumer protections.
                </li>
              </ul>
            </Section>

            <Section id="privacy" icon={LockKeyhole} title="Privacy notice">
              <p>
                We collect only the information needed to run the storefront and fulfil orders: your name,
                email, mobile number, delivery addresses, order contents and status, and limited technical
                data such as your session token and local cart.
              </p>
              <ul className="space-y-2">
                <li>
                  <strong className="text-ink-800">How it is used.</strong> To create and manage your
                  account, process orders, confirm serviceability, provide updates and handle support or
                  cancellations.
                </li>
                <li>
                  <strong className="text-ink-800">Payments.</strong> Payment references are stored for
                  reconciliation. Full card details are handled by the payment gateway and are not stored
                  on our servers.
                </li>
                <li>
                  <strong className="text-ink-800">Sharing.</strong> Limited details may be shared with
                  delivery partners, payment processors and service providers strictly to fulfil your
                  order or operate the site, subject to their own obligations.
                </li>
                <li>
                  <strong className="text-ink-800">Storage.</strong> Your browser may store a sign-in token
                  and guest cart locally. You can clear these through your browser at any time.
                </li>
                <li>
                  <strong className="text-ink-800">Your choices.</strong> You can update your profile and
                  addresses from your account. For access, correction or deletion requests, contact us at{' '}
                  <a href="mailto:hello@agniya.example" className="font-bold text-maroon-800 underline underline-offset-2">
                    hello@agniya.example
                  </a>
                  .
                </li>
              </ul>
              <p>
                We retain order records for as long as needed for operational, accounting and legal
                purposes. This notice should be read with any applicable data protection requirements.
              </p>
            </Section>

            <div className="rounded-2xl border border-ink-900/[0.07] bg-ink-950 p-5 text-cream-200/70 sm:p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-300">Questions?</p>
              <p className="mt-2 font-display text-xl text-cream-50">
                Talk to us before you order.
              </p>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-cream-200/55">
                If anything about safety, serviceability, licensing or eligibility is unclear, contact the
                store. It is better to ask first than to plan a celebration around an order that cannot be
                fulfilled.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href="mailto:hello@agniya.example" className="btn-gold btn-sm">
                  Email the store
                </a>
                <Link to="/catalogue" className="btn-outline-light btn-sm">
                  Browse the catalogue
                </Link>
                <Link to="/track-order" className="btn-outline-light btn-sm">
                  Track an order
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
