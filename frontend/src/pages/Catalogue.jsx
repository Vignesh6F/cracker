import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  Filter,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import Reveal from '../components/Reveal';
import { ProductGridSkeleton } from '../components/Loaders';
import useCategories from '../hooks/useCategories';
import usePageMeta from '../hooks/usePageMeta';
import productService from '../services/productService';
import { apiMessage } from '../services/api';
import { cx, titleCase } from '../utils/format';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'popular', label: 'Most popular' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'discount', label: 'Biggest savings' },
];

const PRICE_BANDS = [
  { label: 'Under ₹200', min: '', max: '200' },
  { label: '₹200 – ₹500', min: '200', max: '500' },
  { label: '₹500 – ₹1,000', min: '500', max: '1000' },
  { label: 'Above ₹1,000', min: '1000', max: '' },
];

function FilterPanel({ filters, categories, onChange, onClear }) {
  const [minPrice, setMinPrice] = useState(filters.minPrice);
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice);

  useEffect(() => {
    setMinPrice(filters.minPrice);
    setMaxPrice(filters.maxPrice);
  }, [filters.minPrice, filters.maxPrice]);

  const submitPrice = (event) => {
    event.preventDefault();
    onChange({ minPrice: minPrice || '', maxPrice: maxPrice || '' });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-500">Collections</p>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => onChange({ category: '' })}
            className={cx(
              'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition',
              !filters.category
                ? 'bg-maroon-800 text-cream-50'
                : 'text-ink-600 hover:bg-cream-100 hover:text-ink-900'
            )}
          >
            All pieces
          </button>
          {categories.map((category) => (
            <button
              key={category._id}
              type="button"
              onClick={() => onChange({ category: category.slug })}
              className={cx(
                'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition',
                filters.category === category.slug
                  ? 'bg-maroon-800 text-cream-50'
                  : 'text-ink-600 hover:bg-cream-100 hover:text-ink-900'
              )}
            >
              <span className="truncate">{category.name}</span>
              <span
                className={cx(
                  'text-[10px]',
                  filters.category === category.slug ? 'text-cream-200/60' : 'text-ink-400'
                )}
              >
                {category.productCount}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-ink-900/10 pt-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-500">Price</p>
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {PRICE_BANDS.map((band) => {
            const active = filters.minPrice === band.min && filters.maxPrice === band.max;
            return (
              <button
                key={band.label}
                type="button"
                onClick={() => onChange({ minPrice: band.min, maxPrice: band.max })}
                className={cx(
                  'rounded-lg border px-2 py-2 text-[10.5px] font-semibold transition',
                  active
                    ? 'border-gold-500 bg-gold-50 text-gold-900'
                    : 'border-ink-900/10 text-ink-600 hover:border-gold-400'
                )}
              >
                {band.label}
              </button>
            );
          })}
        </div>
        <form onSubmit={submitPrice} className="mt-3 flex items-center gap-2">
          <input
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            placeholder="Min ₹"
            aria-label="Minimum price"
            className="input px-2.5 py-2 text-xs"
          />
          <span className="text-ink-300">–</span>
          <input
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            placeholder="Max ₹"
            aria-label="Maximum price"
            className="input px-2.5 py-2 text-xs"
          />
          <button
            type="submit"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-900 text-cream-50 transition hover:bg-maroon-800"
            aria-label="Apply price range"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>

      <div className="border-t border-ink-900/10 pt-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-500">Availability</p>
        <label className="mt-3 flex items-center gap-2.5 text-xs font-medium text-ink-600">
          <input
            type="checkbox"
            checked={filters.inStock === 'true'}
            onChange={(event) => onChange({ inStock: event.target.checked ? 'true' : '' })}
            className="h-4 w-4 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
          />
          In stock only
        </label>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { key: 'featured', label: 'Featured' },
            { key: 'bestSeller', label: 'Best sellers' },
            { key: 'festival', label: 'Festival edit' },
          ].map((flag) => (
            <button
              key={flag.key}
              type="button"
              onClick={() => onChange({ [flag.key]: filters[flag.key] === 'true' ? '' : 'true' })}
              className={cx(
                'rounded-full border px-2.5 py-1 text-[10px] font-bold transition',
                filters[flag.key] === 'true'
                  ? 'border-maroon-800 bg-maroon-800 text-cream-50'
                  : 'border-ink-900/10 text-ink-500 hover:border-gold-400'
              )}
            >
              {flag.label}
            </button>
          ))}
        </div>
      </div>

      <button type="button" onClick={onClear} className="btn-outline btn-sm w-full">
        <RotateCcw className="h-3.5 w-3.5" /> Clear all filters
      </button>
    </div>
  );
}

export default function Catalogue() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCategories();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');

  const filters = useMemo(
    () => ({
      q: searchParams.get('q') || '',
      category: searchParams.get('category') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      sort: searchParams.get('sort') || 'newest',
      inStock: searchParams.get('inStock') || '',
      featured: searchParams.get('featured') || '',
      bestSeller: searchParams.get('bestSeller') || '',
      festival: searchParams.get('festival') || '',
    }),
    [searchParams]
  );

  const pageNumber = Math.max(1, Number(searchParams.get('page')) || 1);

  usePageMeta({
    title: `${filters.category ? `${titleCase(filters.category)} — ` : ''}Catalogue — Agniya Crackers`,
    description:
      'Browse the Agniya Crackers catalogue by collection, price and availability. Filter flower pots, sparklers, chakkars, rockets, fountains, gift boxes and family packs.',
  });

  useEffect(() => {
    setSearchTerm(filters.q);
  }, [filters.q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const params = {
      page: pageNumber,
      limit: 12,
      sort: filters.sort,
    };
    Object.entries(filters).forEach(([key, value]) => {
      if (value && key !== 'sort') params[key] = value;
    });

    productService
      .list(params)
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setPages(data.pages || 0);
        setPage(data.page || 1);
      })
      .catch((apiError) => {
        if (!cancelled) setError(apiMessage(apiError, 'Could not load the catalogue.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters, pageNumber]);

  const updateParams = (patch, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) next.delete(key);
      else next.set(key, value);
    });
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: false });
  };

  const clearFilters = () => setSearchParams(filters.sort !== 'newest' ? { sort: filters.sort } : {});

  const submitSearch = (event) => {
    event.preventDefault();
    updateParams({ q: searchTerm.trim() });
  };

  const activeCount = [
    filters.q,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.inStock,
    filters.featured,
    filters.bestSeller,
    filters.festival,
  ].filter(Boolean).length;

  const activeChips = [
    filters.q && { key: 'q', label: `“${filters.q}”` },
    filters.category && {
      key: 'category',
      label: categories.find((category) => category.slug === filters.category)?.name || titleCase(filters.category),
    },
    (filters.minPrice || filters.maxPrice) && {
      key: 'price',
      label: `₹${filters.minPrice || '0'} – ₹${filters.maxPrice || 'any'}`,
    },
    filters.inStock && { key: 'inStock', label: 'In stock' },
    filters.featured && { key: 'featured', label: 'Featured' },
    filters.bestSeller && { key: 'bestSeller', label: 'Best sellers' },
    filters.festival && { key: 'festival', label: 'Festival edit' },
  ].filter(Boolean);

  const removeChip = (chip) => {
    if (chip.key === 'price') updateParams({ minPrice: '', maxPrice: '' });
    else updateParams({ [chip.key]: '' });
  };

  return (
    <>
      <PageHero
        eyebrow="The catalogue"
        title={
          <>
            Every piece, <span className="italic text-maroon-800">considered.</span>
          </>
        }
        description="Browse the full festive collection. Filter by collection, price and availability — and build a cart at your own pace."
        crumbs={[{ label: 'Catalogue' }]}
      >
        <div className="rounded-2xl border border-gold-300/60 bg-gold-50/80 px-4 py-3 text-[11px] leading-relaxed text-gold-900">
          <strong className="font-bold">Prices shown are catalogue prices.</strong> Checkout is
          enabled only for verified PIN codes once regulatory verification is complete.
        </div>
      </PageHero>

      <section className="container-x py-8 sm:py-10">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={submitSearch} className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search sparklers, gift boxes, fountains…"
              aria-label="Search the catalogue"
              className="input h-11 pl-11 pr-4"
            />
          </form>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="relative inline-flex h-11 items-center gap-2 rounded-xl border border-ink-900/10 bg-white px-4 text-xs font-bold text-ink-700 lg:hidden"
            >
              <Filter className="h-4 w-4" /> Filters
              {activeCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-maroon-800 px-1 text-[9px] text-cream-50">
                  {activeCount}
                </span>
              )}
            </button>
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
              <select
                value={filters.sort}
                onChange={(event) => updateParams({ sort: event.target.value })}
                aria-label="Sort products"
                className="h-11 appearance-none rounded-xl border border-ink-900/10 bg-white pl-9 pr-9 text-xs font-bold text-ink-700 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
              >
                {SORTS.map((sort) => (
                  <option key={sort.value} value={sort.value}>
                    {sort.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
            </div>
          </div>
        </div>

        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Active:</span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => removeChip(chip)}
                className="inline-flex items-center gap-1 rounded-full border border-gold-500/40 bg-gold-50 px-2.5 py-1 text-[10px] font-semibold text-gold-900 transition hover:border-gold-600"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearFilters}
              className="ml-1 text-[10px] font-bold text-maroon-800 underline underline-offset-2"
            >
              Clear
            </button>
          </div>
        )}

        <div className="mt-7 grid gap-7 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card">
              <FilterPanel
                filters={filters}
                categories={categories}
                onChange={updateParams}
                onClear={clearFilters}
              />
            </div>
          </aside>

          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-xs text-ink-500">
                {loading ? 'Loading pieces…' : `${total} ${total === 1 ? 'piece' : 'pieces'} found`}
              </p>
              <p className="hidden text-[10px] uppercase tracking-wide text-ink-400 sm:block">
                Page {page} of {Math.max(1, pages)}
              </p>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            {loading ? (
              <ProductGridSkeleton count={9} />
            ) : products.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title="No pieces match those filters"
                description="Try a different collection, widen the price range or clear your filters to see the full collection."
                action={
                  <button type="button" onClick={clearFilters} className="btn-dark btn-sm">
                    <RotateCcw className="h-3.5 w-3.5" /> Clear filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-3">
                  {products.map((product, index) => (
                    <Reveal key={product._id} delay={(index % 3) * 50}>
                      <ProductCard product={product} />
                    </Reveal>
                  ))}
                </div>
                <Pagination
                  page={page}
                  pages={pages}
                  onChange={(nextPage) => {
                    updateParams({ page: nextPage }, false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </div>
        </div>
      </section>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filters"
        description="Narrow the collection to what you are looking for."
        size="sm"
      >
        <FilterPanel
          filters={filters}
          categories={categories}
          onChange={(patch) => {
            updateParams(patch);
            setFiltersOpen(false);
          }}
          onClear={() => {
            clearFilters();
            setFiltersOpen(false);
          }}
        />
      </Modal>
    </>
  );
}
