const express = require('express');
const {
  listActive,
  listAdmin,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} = require('../controllers/couponController');
const { adminCouponSchema } = require('../utils/schemas');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/active', listActive);
router.get('/admin/list', requireAdmin, listAdmin);
router.post('/', requireAdmin, validate(adminCouponSchema), createCoupon);
router.put('/:id', requireAdmin, validate(adminCouponSchema), updateCoupon);
router.delete('/:id', requireAdmin, deleteCoupon);

module.exports = router;
