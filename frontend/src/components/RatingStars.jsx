import { Star } from 'lucide-react';
import { cx } from '../utils/format';

export default function RatingStars({ rating = 0, count = 0, size = 'sm', light = false }) {
  const starSize = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((index) => {
          const filled = rating >= index - 0.35;
          return (
            <Star
              key={index}
              className={cx(
                starSize,
                filled ? 'fill-gold-500 text-gold-500' : light ? 'text-cream-200/30' : 'text-ink-200'
              )}
            />
          );
        })}
      </div>
      {rating > 0 && (
        <span className={cx('text-[11px] font-semibold', light ? 'text-cream-200/80' : 'text-ink-500')}>
          {Number(rating).toFixed(1)}
          {count > 0 && (
            <span className={light ? 'text-cream-200/50' : 'text-ink-400'}> ({count})</span>
          )}
        </span>
      )}
    </div>
  );
}
