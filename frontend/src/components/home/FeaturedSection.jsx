import ProductCard from '../ProductCard';
import Reveal from '../Reveal';
import SectionHeading from '../SectionHeading';
import { ProductGridSkeleton } from '../Loaders';

export default function FeaturedSection({ products = [], loading = false }) {
  return (
    <section className="section bg-cream-50">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Featured pieces"
            title={
              <>
                The ones everyone <span className="italic text-maroon-800">asks for.</span>
              </>
            }
            description="A handpicked selection of the season — dependable classics and statement pieces for the evening."
            action={{ to: '/catalogue?featured=true', label: 'Shop featured' }}
          />
        </Reveal>

        <div className="mt-10">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {products.map((product, index) => (
                <Reveal key={product._id} delay={(index % 4) * 70}>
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
