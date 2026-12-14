import { cx, discountPercent, formatINR } from '../utils/format';

export default function Price({ price, mrp, size = 'md', light = false, showSave = false }) {
  const off = discountPercent(mrp, price);
  const priceSize =
    size === 'lg' ? 'text-3xl sm:text-4xl' : size === 'sm' ? 'text-base' : 'text-xl';
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span
        className={cx(
          'font-extrabold tracking-tight tabular-nums',
          priceSize,
          light ? 'text-cream-50' : 'text-ink-900'
        )}
      >
        {formatINR(price)}
      </span>
      {Number(mrp) > Number(price) && (
        <span
          className={cx(
            'line-through',
            size === 'lg' ? 'text-base' : 'text-xs',
            light ? 'text-cream-200/50' : 'text-ink-400'
          )}
        >
          {formatINR(mrp)}
        </span>
      )}
      {off > 0 && (
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
          {off}% off
        </span>
      )}
      {showSave && off > 0 && (
        <span className="text-[11px] font-medium text-ink-400">
          Save {formatINR(Number(mrp) - Number(price))}
        </span>
      )}
    </div>
  );
}
