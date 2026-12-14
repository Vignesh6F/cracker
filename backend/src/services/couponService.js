const Coupon = require('../models/Coupon');

/**
 * Validates a coupon against a subtotal. Never throws for a merely invalid
 * coupon - callers decide whether that should be an error (apply) or a notice
 * (cart summary).
 */
async function resolveCoupon(code, subtotal) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return { valid: false, discount: 0, message: '', code: '' };

  const coupon = await Coupon.findOne({ code: normalized });
  if (!coupon) {
    return { valid: false, discount: 0, message: 'This coupon code is not recognised.', code: normalized };
  }
  if (!coupon.active) {
    return { valid: false, discount: 0, message: 'This coupon is no longer active.', code: normalized };
  }
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    return { valid: false, discount: 0, message: 'This coupon has expired.', code: normalized };
  }
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discount: 0, message: 'This coupon has reached its usage limit.', code: normalized };
  }
  if (subtotal < coupon.minOrder) {
    const shortfall = Math.ceil(coupon.minOrder - subtotal);
    return {
      valid: false,
      discount: 0,
      message: `Add ₹${shortfall.toLocaleString('en-IN')} more to use ${normalized}.`,
      code: normalized,
    };
  }

  let discount = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(Math.round(discount), subtotal);

  if (discount <= 0) {
    return { valid: false, discount: 0, message: 'This coupon does not apply to your cart.', code: normalized };
  }

  return {
    valid: true,
    discount,
    message: `${normalized} applied — you save ₹${discount.toLocaleString('en-IN')}.`,
    code: normalized,
    coupon,
  };
}

/** Public-facing list of usable offers for the homepage. */
async function listActiveCoupons() {
  return Coupon.find({
    active: true,
    $and: [
      { $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: new Date() } }] },
      { $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] },
    ],
  })
    .select('code description type value minOrder maxDiscount expiresAt')
    .sort({ createdAt: 1 })
    .lean();
}

module.exports = { resolveCoupon, listActiveCoupons };
