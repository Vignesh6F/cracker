import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Hero from '../components/home/Hero';
import CategorySection from '../components/home/CategorySection';
import FeaturedSection from '../components/home/FeaturedSection';
import WhyChooseUs from '../components/home/WhyChooseUs';
import BestSellers from '../components/home/BestSellers';
import OffersSection from '../components/home/OffersSection';
import FestivalCollection from '../components/home/FestivalCollection';
import Testimonials from '../components/home/Testimonials';
import ComplianceNotice from '../components/ComplianceNotice';
import Newsletter from '../components/Newsletter';
import Reveal from '../components/Reveal';
import usePageMeta from '../hooks/usePageMeta';
import productService from '../services/productService';
import { couponService } from '../services/systemService';

const HOME_META = {
  title: 'Agniya Crackers — Premium Festive Crackers & Gift Boxes',
  description:
    'Explore the Agniya Crackers Diwali collection: flower pots, sparklers, ground chakkars, rockets, fountains, fancy crackers, gift boxes and family celebration packs.',
};

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [festival, setFestival] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offersLoading, setOffersLoading] = useState(true);

  usePageMeta(HOME_META);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const requests = await Promise.allSettled([
        productService.list({ featured: 'true', limit: 8, sort: 'popular' }),
        productService.list({ bestSeller: 'true', limit: 4, sort: 'popular' }),
        productService.list({ festival: 'true', limit: 4, sort: 'newest' }),
        couponService.active(),
      ]);

      if (cancelled) return;

      if (requests[0].status === 'fulfilled') setFeatured(requests[0].value.products || []);
      if (requests[1].status === 'fulfilled') setBestSellers(requests[1].value.products || []);
      if (requests[2].status === 'fulfilled') setFestival(requests[2].value.products || []);
      if (requests[3].status === 'fulfilled') setCoupons(requests[3].value.coupons || []);

      setLoading(false);
      setOffersLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Hero />
      <section className="container-x -mt-6 sm:-mt-8">
        <Reveal>
          <ComplianceNotice compact />
        </Reveal>
      </section>
      <CategorySection />
      <FeaturedSection products={featured.slice(0, 8)} loading={loading} />
      <WhyChooseUs />
      <BestSellers products={bestSellers.slice(0, 4)} loading={loading} />
      <OffersSection coupons={coupons.slice(0, 2)} loading={offersLoading} />
      <FestivalCollection />

      {festival.length > 0 && (
        <section className="pb-16 sm:pb-20">
          <div className="container-x">
            <Reveal>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">From the festival edit</p>
                  <h2 className="mt-3 text-2xl sm:text-3xl">A few pieces from the 2026 edit</h2>
                </div>
                <Link to="/catalogue?festival=true" className="link-arrow group shrink-0">
                  View all
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {festival.slice(0, 4).map((product) => (
                <Link
                  key={product._id}
                  to={`/product/${product.slug}`}
                  className="group flex items-center gap-3 rounded-2xl border border-ink-900/[0.06] bg-white p-3 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-xl bg-cream-100 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink-800">{product.name}</p>
                    <p className="mt-1 text-[11px] text-ink-400">{product.unit}</p>
                    <p className="mt-1 text-xs font-extrabold text-maroon-800">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Testimonials />
      <Newsletter className="pb-16 sm:pb-20" />
    </>
  );
}
