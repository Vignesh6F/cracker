import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import Logo from './Logo';
import CategoryGlyph from './CategoryGlyph';
import useCategories from '../hooks/useCategories';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSystem } from '../context/SystemContext';
import { cx } from '../utils/format';

const navClass = ({ isActive }) =>
  cx(
    'rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors duration-200',
    isActive
      ? 'bg-cream-200/80 text-maroon-800'
      : 'text-ink-600 hover:bg-cream-100 hover:text-ink-950'
  );

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { config } = useSystem();
  const { categories } = useCategories();

  const [scrolled, setScrolled] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');

  const shopRef = useRef(null);
  const accountRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setShopOpen(false);
    setAccountOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClick = (event) => {
      if (shopRef.current && !shopRef.current.contains(event.target)) setShopOpen(false);
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => searchRef.current?.focus(), 80);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const submitSearch = (event) => {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `/catalogue?q=${encodeURIComponent(term)}` : '/catalogue');
    setSearchOpen(false);
  };

  const initials = (user?.name || 'A')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-ink-950 text-cream-200/75">
        <div className="container-x flex h-9 items-center justify-between gap-3 text-[10.5px] font-medium tracking-wide">
          <p className="flex min-w-0 items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-400" />
            <span className="truncate">
              Complimentary delivery above ₹1,500 &middot; verified PIN codes only
            </span>
          </p>
          <div className="hidden items-center gap-4 sm:flex">
            <Link to="/track-order" className="transition hover:text-gold-300">
              Track order
            </Link>
            <span className="h-3 w-px bg-cream-100/15" />
            <span
              className={cx(
                'inline-flex items-center gap-1.5 font-semibold',
                config.purchasingEnabled ? 'text-emerald-300' : 'text-gold-300'
              )}
            >
              <span
                className={cx(
                  'h-1.5 w-1.5 rounded-full',
                  config.purchasingEnabled ? 'bg-emerald-400' : 'animate-pulse bg-gold-400'
                )}
              />
              {config.purchasingEnabled
                ? 'Ordering open for verified PIN codes'
                : 'Ordering paused — licensing verification in progress'}
            </span>
          </div>
        </div>
      </div>

      <div
        className={cx(
          'border-b bg-cream-50/92 backdrop-blur-xl transition-shadow duration-300',
          scrolled ? 'border-ink-900/10 shadow-nav' : 'border-transparent'
        )}
      >
        <div className="container-x flex h-[68px] items-center justify-between gap-4 sm:h-[74px]">
          <Logo />

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>

            <div
              className="relative"
              ref={shopRef}
              onMouseEnter={() => setShopOpen(true)}
              onMouseLeave={() => setShopOpen(false)}
            >
              <button
                type="button"
                onClick={() => setShopOpen((open) => !open)}
                aria-expanded={shopOpen}
                aria-haspopup="true"
                className={cx(
                  'inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors',
                  location.pathname.startsWith('/catalogue') || location.pathname.startsWith('/product')
                    ? 'bg-cream-200/80 text-maroon-800'
                    : 'text-ink-600 hover:bg-cream-100 hover:text-ink-950'
                )}
              >
                Shop
                <ChevronDown
                  className={cx('h-3.5 w-3.5 transition-transform', shopOpen && 'rotate-180')}
                />
              </button>

              {shopOpen && (
                <div className="absolute left-1/2 top-full w-[min(92vw,760px)] -translate-x-1/2 pt-3">
                  <div className="overflow-hidden rounded-3xl border border-ink-900/10 bg-cream-50 shadow-lift animate-fade-up">
                    <div className="grid gap-5 p-5 sm:grid-cols-[1.45fr_0.75fr] sm:p-6">
                      <div>
                        <p className="eyebrow">Collections</p>
                        <div className="mt-3 grid grid-cols-2 gap-1">
                          {categories.slice(0, 8).map((category) => (
                            <Link
                              key={category._id}
                              to={`/catalogue?category=${category.slug}`}
                              className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-white"
                            >
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold-500/25 bg-cream-100 text-gold-700 transition group-hover:bg-gold-500 group-hover:text-ink-950">
                                <CategoryGlyph slug={category.slug} className="h-[18px] w-[18px]" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-[13px] font-semibold text-ink-800">
                                  {category.name}
                                </span>
                                <span className="text-[10px] text-ink-400">
                                  {category.productCount} pieces
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                        <Link
                          to="/catalogue"
                          className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-maroon-800 hover:text-gold-700"
                        >
                          View the full catalogue
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      <Link
                        to="/catalogue?category=gift-boxes"
                        className="group relative flex min-h-[190px] flex-col justify-end overflow-hidden rounded-2xl bg-ink-900 p-5"
                      >
                        <img
                          src="/products/diwali-glow-gift-box.svg"
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-105 group-hover:opacity-65"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                        <div className="relative">
                          <p className="eyebrow text-gold-300">Gifting</p>
                          <p className="mt-1.5 font-display text-xl leading-tight text-cream-50">
                            The Diwali gift edit
                          </p>
                          <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-gold-300">
                            Explore gift boxes <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/catalogue?category=gift-boxes" className={() => navClass({ isActive: false })}>
              Gifting
            </NavLink>
            <NavLink to="/catalogue?category=family-packs" className={() => navClass({ isActive: false })}>
              Family packs
            </NavLink>
            <NavLink to="/catalogue?sort=discount" className={() => navClass({ isActive: false })}>
              Offers
            </NavLink>
            <NavLink to="/safety" className={navClass}>
              Safety &amp; legal
            </NavLink>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className="grid h-10 w-10 place-items-center rounded-full text-ink-500 transition hover:bg-cream-200/70 hover:text-ink-900"
            >
              {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
            </button>

            <span className="mx-1 hidden h-5 w-px bg-ink-900/10 sm:block" />

            {user ? (
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-ink-900/10 bg-white/70 py-1 pl-1 pr-2 transition hover:border-gold-500/60"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-maroon-800 text-[11px] font-extrabold tracking-wide text-cream-50">
                    {initials}
                  </span>
                  <span className="hidden max-w-[76px] truncate text-xs font-semibold text-ink-800 sm:block">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-ink-400 sm:block" />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-lift animate-fade-up"
                  >
                    <div className="border-b border-ink-900/10 px-4 py-3">
                      <p className="truncate text-sm font-bold text-ink-900">{user.name}</p>
                      <p className="truncate text-[11px] text-ink-400">{user.email}</p>
                    </div>
                    <div className="p-1.5">
                      <Link
                        to="/account"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-white"
                      >
                        <UserRound className="h-4 w-4 text-gold-600" /> My profile
                      </Link>
                      <Link
                        to="/account/orders"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-white"
                      >
                        <Package className="h-4 w-4 text-gold-600" /> My orders
                      </Link>
                      <Link
                        to="/account/addresses"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-white"
                      >
                        <MapPin className="h-4 w-4 text-gold-600" /> Saved addresses
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          role="menuitem"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-white"
                        >
                          <LayoutDashboard className="h-4 w-4 text-gold-600" /> Admin dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-maroon-700 transition hover:bg-maroon-50"
                      >
                        <LogOut className="h-4 w-4" /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
                className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-ink-700 transition hover:bg-cream-200/70 hover:text-ink-950 sm:inline-flex"
              >
                <UserRound className="h-4 w-4" />
                Sign in
              </Link>
            )}

            <Link
              to="/cart"
              className="relative flex items-center gap-2 rounded-full bg-ink-900 px-3 py-2 text-cream-50 transition hover:bg-ink-800 sm:px-4 sm:py-2.5"
              aria-label={`Shopping cart with ${itemCount} items`}
            >
              <span className="relative">
                <ShoppingBag className="h-4 w-4" />
                {itemCount > 0 && (
                  <span className="absolute -right-2 -top-2 grid h-4 min-w-[16px] place-items-center rounded-full bg-gold-500 px-1 text-[9px] font-extrabold text-ink-950">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </span>
              <span className="hidden text-xs font-bold sm:inline">Cart</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center rounded-full text-ink-700 transition hover:bg-cream-200/70 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-ink-900/10 bg-cream-50">
            <div className="container-x py-3">
              <form onSubmit={submitSearch} className="relative mx-auto max-w-3xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  ref={searchRef}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search sparklers, gift boxes, family packs…"
                  aria-label="Search the catalogue"
                  className="h-12 w-full rounded-full border border-ink-900/10 bg-white pl-11 pr-28 text-sm text-ink-900 placeholder:text-ink-300 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 inline-flex h-9 items-center gap-1.5 rounded-full bg-ink-900 px-4 text-xs font-bold text-cream-50 transition hover:bg-maroon-800"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 cursor-default bg-ink-950/60 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 right-0 flex w-[89%] max-w-sm flex-col overflow-y-auto bg-cream-50 shadow-lift">
            <div className="flex items-center justify-between border-b border-ink-900/10 px-5 py-4">
              <Logo compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="grid h-9 w-9 place-items-center rounded-full bg-cream-200/70 text-ink-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 px-5 py-5">
              <form onSubmit={submitSearch} className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search the festive collection"
                  aria-label="Search products"
                  className="input h-11 pl-10"
                />
              </form>

              <nav className="mt-5 space-y-0.5" aria-label="Mobile primary">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/catalogue', label: 'Shop all crackers' },
                  { to: '/catalogue?sort=discount', label: 'Special offers' },
                  { to: '/safety', label: 'Safety & legal' },
                  { to: '/track', label: 'Track your order' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-ink-800 transition hover:bg-white"
                  >
                    {item.label}
                    <ArrowRight className="h-3.5 w-3.5 text-gold-600" />
                  </Link>
                ))}
              </nav>

              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">
                Collections
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {categories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/catalogue?category=${category.slug}`}
                    className="flex items-center gap-2 rounded-xl border border-ink-900/[0.06] bg-white px-2.5 py-2.5"
                  >
                    <CategoryGlyph slug={category.slug} className="h-4 w-4 text-gold-700" />
                    <span className="truncate text-[11px] font-semibold text-ink-700">
                      {category.name}
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-gold-300/60 bg-gold-50 p-4">
                <p className="text-[11px] font-bold text-gold-900">
                  {config.purchasingEnabled ? 'Ordering is open' : 'Ordering is paused'}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-gold-800/90">
                  {config.purchasingEnabled
                    ? 'Delivery is limited to verified serviceable PIN codes.'
                    : 'Checkout is disabled while licensing and delivery eligibility are verified.'}
                </p>
              </div>
            </div>

            <div className="border-t border-ink-900/10 px-5 py-4">
              {user ? (
                <div className="space-y-2">
                  <Link
                    to="/account"
                    className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-sm font-semibold text-ink-800"
                  >
                    <UserRound className="h-4 w-4 text-gold-600" /> {user.name}
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-sm font-semibold text-ink-800"
                    >
                      <LayoutDashboard className="h-4 w-4 text-gold-600" /> Admin dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-maroon-700"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn-outline btn-sm">
                    Sign in
                  </Link>
                  <Link to="/register" className="btn-gold btn-sm">
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
