import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldAlert,
  Store,
  Tags,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useSystem } from '../context/SystemContext';
import { cx } from '../utils/format';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: Store },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { config } = useSystem();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const nav = (
    <nav className="space-y-1" aria-label="Admin">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cx(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition',
              isActive
                ? 'bg-gold-500 text-ink-950 shadow-gold'
                : 'text-cream-200/65 hover:bg-white/[0.06] hover:text-cream-50'
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
          <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-40" />
        </NavLink>
      ))}
    </nav>
  );

  const statusCard = (
    <div className="rounded-2xl border border-cream-100/10 bg-white/[0.04] p-3.5">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-300">
        <ShieldAlert className="h-3.5 w-3.5" /> Ordering status
      </p>
      <p className="mt-2 text-xs font-semibold text-cream-50">
        {config.purchasingEnabled ? 'Open for verified PIN codes' : 'Paused'}
      </p>
      <p className="mt-1 text-[10px] leading-relaxed text-cream-200/45">
        {config.legalEligibilityVerified
          ? 'Environment verification flag is set to true.'
          : 'Legal eligibility flag is false — checkout remains blocked.'}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream-100/60">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-y-auto bg-ink-950 px-4 py-5 lg:flex">
        <Logo light />
        <div className="mt-7 flex-1">
          {nav}
          <div className="mt-6">{statusCard}</div>
        </div>
        <div className="mt-5 space-y-1 border-t border-cream-100/10 pt-4">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-cream-200/60 transition hover:bg-white/[0.06] hover:text-cream-50"
          >
            <ExternalLink className="h-4 w-4" /> View storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-rose-300/80 transition hover:bg-rose-500/10 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-ink-900/10 bg-cream-50/95 backdrop-blur-lg">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-full border border-ink-900/10 bg-white text-ink-700 lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-700">
                  Agniya store admin
                </p>
                <p className="text-sm font-bold text-ink-900">{user?.name || 'Administrator'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={cx(
                  'hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide sm:inline-flex',
                  config.purchasingEnabled
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-gold-300/70 bg-gold-50 text-gold-800'
                )}
              >
                <span
                  className={cx(
                    'h-1.5 w-1.5 rounded-full',
                    config.purchasingEnabled ? 'bg-emerald-500' : 'bg-gold-500'
                  )}
                />
                {config.purchasingEnabled ? 'Ordering open' : 'Ordering paused'}
              </span>
              <Link to="/" className="btn-outline btn-sm hidden sm:inline-flex">
                Storefront <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 flex w-[84%] max-w-xs flex-col overflow-y-auto bg-ink-950 px-4 py-5">
            <div className="flex items-center justify-between">
              <Logo light />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-cream-100"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-7 flex-1">
              {nav}
              <div className="mt-6">{statusCard}</div>
            </div>
            <div className="mt-5 space-y-1 border-t border-cream-100/10 pt-4">
              <Link
                to="/"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-cream-200/60"
              >
                <ExternalLink className="h-4 w-4" /> View storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-rose-300/80"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
