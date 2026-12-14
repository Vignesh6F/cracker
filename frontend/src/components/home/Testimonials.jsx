import { Quote } from 'lucide-react';
import RatingStars from '../RatingStars';
import Reveal from '../Reveal';

const reviews = [
  {
    quote:
      'The gift box felt genuinely premium — the keepsake box alone was worth it. Ordering was simple and the updates were clear.',
    name: 'Meera R.',
    city: 'Chennai',
    rating: 5,
  },
  {
    quote:
      'The fountains were the quiet highlight of our courtyard evening. Everything arrived well packed and clearly labelled.',
    name: 'Arjun & Divya',
    city: 'Coimbatore',
    rating: 5,
  },
  {
    quote:
      'Loved that each listing explains exactly what the piece does. The sparklers were the hit of the evening with the kids.',
    name: 'Karthik S.',
    city: 'Chennai',
    rating: 4.5,
  },
];

export default function Testimonials() {
  return (
    <section className="section bg-cream-50">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">
              <span className="inline-block h-px w-6 bg-current opacity-60" />
              Customer stories
            </p>
            <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
              Loved by festive <span className="italic text-maroon-800">families.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-500">
              Preview feedback shared by our early-access community as we prepared the 2026 collection.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {reviews.map((review, index) => (
            <Reveal key={review.name} delay={index * 80}>
              <figure className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white p-6 shadow-card">
                <Quote className="absolute -right-2 -top-2 h-20 w-20 text-gold-500/[0.08]" />
                <RatingStars rating={review.rating} size="lg" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-600">
                  “{review.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-ink-900/10 pt-4">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-maroon-800 text-xs font-extrabold text-cream-50">
                    {review.name
                      .split(' ')
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join('')}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink-900">{review.name}</p>
                    <p className="text-[11px] text-ink-400">{review.city}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
