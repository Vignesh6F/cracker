import { Loader2 } from 'lucide-react';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-ink-500">
      <span className="grid h-12 w-12 place-items-center rounded-full border border-gold-500/30 bg-cream-100 text-gold-600">
        <Loader2 className="h-5 w-5 animate-spin" />
      </span>
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-ink-900/5 bg-white">
          <div className="skeleton aspect-square rounded-none" />
          <div className="space-y-3 p-4">
            <div className="skeleton h-3 w-1/2" />
            <div className="skeleton h-4 w-4/5" />
            <div className="skeleton h-3 w-2/3" />
            <div className="skeleton h-9 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RowSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton h-14 w-full" />
      ))}
    </div>
  );
}
