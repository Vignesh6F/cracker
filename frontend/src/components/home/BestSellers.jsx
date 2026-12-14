import ProductCard from '../ProductCard';
import Reveal from '../Reveal';
import SectionHeading from '../SectionHeading';
import { ProductGridSkeleton } from '../Loaders';

export default function BestSellers({ products = [], loading = false }) {
  return (
    <section className="relative overflow-hidden bg-ink-950 section">
      <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(circle_at_15%_20%,rgba(216,166,76,0.16),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(110,26,51,0.35),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
      <div className="container-x relative">
        <Reveal>
          <SectionHeading
            light
            eyebrow="Best sellers"
            title={
              <>
                The pieces that come <span className="italic text-gold-300">back</span> every year.
              </>
            }
            description="Consistently chosen by festive families — dependable effects, thoughtful packing and honest value."
            action={{ to: '/catalogue?bestSeller=true', label: 'Shop best sellers' }}
          />
        </Reveal>

        <div className="mt-10">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {products.map((product, index) => (
                <Reveal key={product._id} delay={index * 60}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
