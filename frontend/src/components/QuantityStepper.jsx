import { Minus, Plus } from 'lucide-react';

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 50,
  disabled = false,
  size = 'md',
  onRemoveAtMin = false,
}) {
  const height = size === 'sm' ? 'h-9' : 'h-11';
  const decrease = () => {
    if (value <= min && onRemoveAtMin) {
      onChange(0);
      return;
    }
    onChange(Math.max(min, value - 1));
  };

  return (
    <div
      className={`inline-flex items-center rounded-full border border-ink-900/10 bg-white ${height} ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        onClick={decrease}
        disabled={disabled}
        aria-label="Decrease quantity"
        className="grid h-full w-9 place-items-center rounded-l-full text-ink-500 transition hover:bg-cream-100 hover:text-ink-900 disabled:cursor-not-allowed"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 select-none text-center text-sm font-bold tabular-nums text-ink-900">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className="grid h-full w-9 place-items-center rounded-r-full text-ink-500 transition hover:bg-cream-100 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
