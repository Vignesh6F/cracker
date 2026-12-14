export const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const discountPercent = (mrp, price) => {
  const base = Number(mrp) || 0;
  const sale = Number(price) || 0;
  if (!base || base <= sale) return 0;
  return Math.round(((base - sale) / base) * 100);
};

export const cx = (...classes) => classes.filter(Boolean).join(' ');

export const ORDER_STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

export const ORDER_STATUS = {
  placed: {
    label: 'Placed',
    description: 'Order received and awaiting store confirmation.',
    className: 'bg-gold-100 text-gold-800 border-gold-300/60',
  },
  confirmed: {
    label: 'Confirmed',
    description: 'Order confirmed by the store.',
    className: 'bg-ink-100 text-ink-700 border-ink-300/50',
  },
  packed: {
    label: 'Packed',
    description: 'Items packed and ready for dispatch.',
    className: 'bg-maroon-100 text-maroon-700 border-maroon-200',
  },
  shipped: {
    label: 'Shipped',
    description: 'On the way with our verified delivery partner.',
    className: 'bg-gold-50 text-gold-700 border-gold-200',
  },
  delivered: {
    label: 'Delivered',
    description: 'Order delivered. Thank you for celebrating with us.',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  cancelled: {
    label: 'Cancelled',
    description: 'Order cancelled and stock restored.',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const PAYMENT_STATUS = {
  pending: { label: 'Pending', className: 'bg-gold-50 text-gold-700 border-gold-200' },
  paid: { label: 'Paid', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  failed: { label: 'Failed', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  refunded: { label: 'Refunded', className: 'bg-ink-100 text-ink-600 border-ink-200' },
};

export const paymentMethodLabel = (method) =>
  ({
    upi: 'UPI',
    gateway: 'Card / netbanking via payment gateway',
    cod: 'Cash on delivery',
  })[method] || method;

export const titleCase = (value = '') =>
  value.replace(/[-_]/g, ' ').replace(/\b\w/g, (match) => match.toUpperCase());

export const buildQuery = (params) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  return search.toString();
};
