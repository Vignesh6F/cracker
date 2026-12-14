import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Package, UserRound } from 'lucide-react';
import PageHero from '../../components/PageHero';
import { useAuth } from '../../context/AuthContext';
import { cx, formatDate } from '../../utils/format';

const links = [
  { to: '/account', label: 'Profile', icon: UserRound, end: true },
  { to: '/account/orders', label: 'Orders', icon: Package },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
];

export default function AccountLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.name || 'A')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      <PageHero
        eyebrow="Your account"
        title={
          <>
            Hello, <span className="italic text-maroon-800">{user?.name?.split(' ')[0] || 'there'}.</span>
          </>
        }
        description="Manage your profile, saved addresses and order history. Your cart and details stay with your account."
        crumbs={[{ label: 'Account' }]}
      >
        <div className="flex items-center gap-3 rounded-2xl border border-ink-900/[0.07] bg-white px-4 py-3 shadow-card">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-maroon-800 text-xs font-extrabold text-cream-50">
            {initials}
          </span>
          <div>
            <p className="text-xs font-bold text-ink-900">{user?.name}</p>
            <p className="text-[10px] text-ink-400">
              Member since {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>
      </PageHero>

      <section className="container-x py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <aside>
            <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-2 shadow-card lg:sticky lg:top-28">
              <nav className="flex gap-1 overflow-x-auto no-scrollbar lg:flex-col" aria-label="Account">
                {links.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cx(
                        'flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold transition lg:w-full',
                        isActive
                          ? 'bg-maroon-800 text-cream-50'
                          : 'text-ink-600 hover:bg-cream-100 hover:text-ink-900'
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-maroon-700 transition hover:bg-maroon-50 lg:w-full"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </nav>
            </div>

            <div className="mt-3 hidden rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900 lg:block">
              <p className="font-bold uppercase tracking-wide">Need help?</p>
              <p className="mt-1 text-gold-800/90">
                Write to hello@agniya.example or use the safety &amp; legal page for delivery,
                licensing and eligibility details.
              </p>
              <Link to="/safety" className="mt-2 inline-block font-bold underline underline-offset-2">
                Safety &amp; legal
              </Link>
            </div>
          </aside>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </section>
    </>
  );
}
