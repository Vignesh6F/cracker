import { ORDER_STATUS, PAYMENT_STATUS, cx } from '../utils/format';

export function OrderStatusBadge({ status, className = '' }) {
  const tone = ORDER_STATUS[status] || ORDER_STATUS.placed;
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
        tone.className,
        className
      )}
    >
      {tone.label}
    </span>
  );
}

export function PaymentStatusBadge({ status, className = '' }) {
  const tone = PAYMENT_STATUS[status] || PAYMENT_STATUS.pending;
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
        tone.className,
        className
      )}
    >
      {tone.label}
    </span>
  );
}
