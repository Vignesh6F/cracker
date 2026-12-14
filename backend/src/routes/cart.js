const express = require('express');
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  applyCoupon,
  removeCoupon,
} = require('../controllers/cartController');
const { cartItemSchema, cartQuantitySchema, applyCouponSchema } = require('../utils/schemas');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { sensitiveLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.use(requireAuth);

router.get('/', getCart);
router.post('/items', sensitiveLimiter, validate(cartItemSchema), addItem);
router.put('/items/:productId', sensitiveLimiter, validate(cartQuantitySchema), updateItem);
router.delete('/items/:productId', removeItem);
router.delete('/', clearCart);
router.post('/coupon', sensitiveLimiter, validate(applyCouponSchema), applyCoupon);
router.delete('/coupon', removeCoupon);

module.exports = router;
