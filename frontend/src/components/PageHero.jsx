import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHero({ eyebrow, title, description, crumbs = [], children, tone = 'cream' }) {
  const dark = tone === 'dark';

  return (
    <section
      className={
        dark
          ? 'relative overflow-hidden bg-ink-950 py-12 sm:py-16'
          : 'relative overflow-hidden paper border-b border-ink-900/[0.06] py-10 sm:py-14'
      }
    >
      {dark && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-navy-glow" />
          <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl" />
        </>
      )}
      <div className="container-x relative">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <Link to="/" className={dark ? 'text-cream-200/50 hover:text-gold-300' : 'text-ink-400 hover:text-maroon-800'}>
              Home
            </Link>
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                <ChevronRight className={`h-3 w-3 ${dark ? 'text-cream-200/30' : 'text-ink-300'}`} />
                {crumb.to ? (
                  <Link
                    to={crumb.to}
                    className={dark ? 'text-cream-200/60 hover:text-gold-300' : 'text-ink-500 hover:text-maroon-800'}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className={dark ? 'font-semibold text-cream-100' : 'font-semibold text-ink-800'}>
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            {eyebrow && <p className={`eyebrow ${dark ? 'text-gold-300' : ''}`}>{eyebrow}</p>}
            <h1
              className={`mt-2.5 text-3xl leading-[1.1] sm:text-4xl lg:text-[2.9rem] ${
                dark ? 'text-cream-50' : ''
              }`}
            >
              {title}
            </h1>
            {description && (
              <p
                className={`mt-3 max-w-2xl text-sm leading-relaxed ${
                  dark ? 'text-cream-200/65' : 'text-ink-500'
                }`}
              >
                {description}
              </p>
            )}
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </div>
      </div>
    </section>
  );
}
