import { ChevronLeft, ChevronRight } from 'lucide-react';

function getPages(page, pages) {
  if (pages <= 6) return Array.from({ length: pages }, (_, index) => index + 1);
  const set = new Set([1, pages, page, page - 1, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...set].sort((a, b) => a - b);
  const output = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) output.push('…');
    output.push(value);
  });
  return output;
}

export default function Pagination({ page = 1, pages = 1, onChange }) {
  if (!pages || pages <= 1) return null;
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="grid h-10 w-10 place-items-center rounded-full border border-ink-900/10 bg-white text-ink-600 transition hover:border-gold-500 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {getPages(page, pages).map((entry, index) =>
        entry === '…' ? (
          <span key={`ellipsis-${index}`} className="px-1.5 text-ink-400">
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            onClick={() => onChange(entry)}
            aria-current={entry === page ? 'page' : undefined}
            className={`h-10 min-w-10 rounded-full px-3 text-sm font-bold transition ${
              entry === page
                ? 'bg-ink-900 text-cream-50 shadow-card'
                : 'border border-ink-900/10 bg-white text-ink-600 hover:border-gold-500'
            }`}
          >
            {entry}
          </button>
        )
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        className="grid h-10 w-10 place-items-center rounded-full border border-ink-900/10 bg-white text-ink-600 transition hover:border-gold-500 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
