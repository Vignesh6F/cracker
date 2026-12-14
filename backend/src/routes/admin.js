const express = require('express');
const { dashboard, listCustomers, getCustomer } = require('../controllers/adminController');
const {
  adminListOrders,
  adminGetOrder,
  adminUpdateStatus,
  adminUpdatePayment,
  adminCancelOrder,
} = require('../controllers/orderController');
const {
  getAdminSettings,
  updateAdminSettings,
} = require('../controllers/settingsController');
const {
  orderStatusSchema,
  paymentStatusSchema,
  cancelOrderSchema,
  settingsSchema,
} = require('../utils/schemas');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAdmin);

router.get('/dashboard', dashboard);

router.get('/orders', adminListOrders);
router.get('/orders/:id', adminGetOrder);
router.patch('/orders/:id/status', validate(orderStatusSchema), adminUpdateStatus);
router.patch('/orders/:id/payment', validate(paymentStatusSchema), adminUpdatePayment);
router.post('/orders/:id/cancel', validate(cancelOrderSchema), adminCancelOrder);

router.get('/customers', listCustomers);
router.get('/customers/:id', getCustomer);

router.get('/settings', getAdminSettings);
router.put('/settings', validate(settingsSchema), updateAdminSettings);

module.exports = router;
