import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import CategoryGlyph from '../CategoryGlyph';
import Reveal from '../Reveal';
import SectionHeading from '../SectionHeading';
import useCategories from '../../hooks/useCategories';

export default function CategorySection() {
  const { categories, loading } = useCategories();

  return (
    <section id="collections" className="section paper scroll-mt-24">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Shop by collection"
            title={
              <>
                A collection for every kind of{' '}
                <span className="italic text-maroon-800">celebration.</span>
              </>
            }
            description="From the first sparkler for little hands to a grand family finale — explore the festive edit by collection."
            action={{ to: '/catalogue', label: 'Browse all pieces' }}
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {(loading ? Array.from({ length: 8 }) : categories).map((category, index) =>
            loading ? (
              <div key={index} className="skeleton h-[176px] rounded-2xl" />
            ) : (
              <Reveal key={category._id} delay={index * 40}>
                <Link
                  to={`/catalogue?category=${category.slug}`}
                  className="group relative flex h-full min-h-[176px] flex-col justify-between overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white p-5 transition-all duration-500 hover:-translate-y-1 hover:border-gold-400/70 hover:shadow-lift"
                >
                  <span className="pointer-events-none absolute -right-8 -top-8 font-display text-[92px] leading-none text-ink-900/[0.035] transition-colors group-hover:text-gold-500/10">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="grid h-12 w-12 place-items-center rounded-full border border-gold-500/25 bg-cream-100 text-gold-700 transition-all duration-500 group-hover:bg-gold-500 group-hover:text-ink-950 group-hover:shadow-gold">
                    <CategoryGlyph slug={category.slug} className="h-6 w-6" />
                  </span>
                  <div className="relative mt-6">
                    <h3 className="font-display text-lg leading-tight text-ink-900">
                      {category.name}
                    </h3>
                    <div className="mt-1.5 flex items-center justify-between">
                      <p className="text-[11px] text-ink-400">{category.productCount} pieces</p>
                      <ArrowUpRight className="h-4 w-4 text-gold-600 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            )
          )}
        </div>
      </div>
    </section>
  );
}
