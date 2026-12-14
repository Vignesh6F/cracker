import { Link } from 'react-router-dom';

const FlameMark = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="logo-flame" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f5e2b0" />
        <stop offset="0.55" stopColor="#d8a64c" />
        <stop offset="1" stopColor="#bd8733" />
      </linearGradient>
    </defs>
    <path
      d="M12 2.4c2.6 3.5 1.2 5.2 0 6.6-1.2-1.4-2.6-3.1 0-6.6Z"
      fill="url(#logo-flame)"
    />
    <path
      d="M12 6.8c3.7 3.5 5.6 5.9 5.6 9.4a5.6 5.6 0 0 1-11.2 0c0-3.5 1.9-5.9 5.6-9.4Z"
      fill="url(#logo-flame)"
    />
    <path
      d="M12 12.3c1.8 1.7 2.7 3 2.7 4.5a2.7 2.7 0 0 1-5.4 0c0-1.5.9-2.8 2.7-4.5Z"
      fill="#4a0e1e"
    />
  </svg>
);

export default function Logo({ light = false, compact = false, className = '' }) {
  return (
    <Link
      to="/"
      aria-label="Agniya Crackers — home"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-gold-500/40 bg-ink-900 shadow-gold transition-transform duration-500 group-hover:rotate-6">
        <span className="absolute inset-0 bg-gold-500/10 blur-md" />
        <FlameMark className="relative h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[19px] font-semibold tracking-[0.2em] ${
            light ? 'text-cream-50' : 'text-ink-900'
          }`}
        >
          AGNIYA
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[8px] font-bold uppercase tracking-[0.34em] ${
              light ? 'text-gold-300/80' : 'text-gold-700'
            }`}
          >
            Festive Crackers
          </span>
        )}
      </span>
    </Link>
  );
}

export { FlameMark };
