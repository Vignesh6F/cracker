const asyncHandler = require('../utils/asyncHandler');
const cartService = require('../services/cartService');

const getCart = asyncHandler(async (req, res) => {
  res.json({ success: true, cart: await cartService.getCart(req.user._id) });
});

const addItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addItem(req.user._id, req.body.productId, req.body.quantity);
  res.status(201).json({ success: true, message: 'Added to cart.', cart });
});

const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItem(
    req.user._id,
    req.params.productId,
    req.body.quantity
  );
  res.json({ success: true, message: 'Cart updated.', cart });
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.productId);
  res.json({ success: true, message: 'Item removed.', cart });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  res.json({ success: true, message: 'Cart cleared.', cart });
});

const applyCoupon = asyncHandler(async (req, res) => {
  const cart = await cartService.applyCoupon(req.user._id, req.body.code);
  res.json({ success: true, message: 'Coupon applied.', cart });
});

const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCoupon(req.user._id);
  res.json({ success: true, message: 'Coupon removed.', cart });
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, applyCoupon, removeCoupon };
