const Coupon = require('../models/Coupon');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const couponService = require('../services/couponService');

const listActive = asyncHandler(async (_req, res) => {
  const coupons = await couponService.listActiveCoupons();
  res.json({
    success: true,
    coupons: coupons.map((coupon) => ({
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      value: coupon.value,
      minOrder: coupon.minOrder,
      maxDiscount: coupon.maxDiscount,
      expiresAt: coupon.expiresAt,
    })),
  });
});

const listAdmin = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, coupons });
});

const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, message: 'Coupon created.', coupon });
});

const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found.');
  const fields = [
    'code', 'description', 'type', 'value', 'minOrder', 'maxDiscount',
    'usageLimit', 'active', 'expiresAt',
  ];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) coupon[field] = req.body[field];
  });
  await coupon.save();
  res.json({ success: true, message: 'Coupon updated.', coupon });
});

const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found.');
  res.json({ success: true, message: 'Coupon deleted.' });
});

module.exports = { listActive, listAdmin, createCoupon, updateCoupon, deleteCoupon };
