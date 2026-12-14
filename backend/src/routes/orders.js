const express = require('express');
const {
  checkout,
  myOrders,
  getOrder,
  cancelOrder,
  trackOrder,
} = require('../controllers/orderController');
const { checkoutSchema, cancelOrderSchema } = require('../utils/schemas');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { sensitiveLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.get('/track', trackOrder);

router.post('/checkout', requireAuth, sensitiveLimiter, validate(checkoutSchema), checkout);
router.get('/mine', requireAuth, myOrders);
router.get('/:id', requireAuth, getOrder);
router.post('/:id/cancel', requireAuth, validate(cancelOrderSchema), cancelOrder);

module.exports = router;
