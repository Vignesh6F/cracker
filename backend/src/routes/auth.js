const express = require('express');
const {
  register,
  login,
  logout,
  me,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require('../controllers/authController');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
  addressUpdateSchema,
} = require('../utils/schemas');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { authLimiter, sensitiveLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/logout', requireAuth, logout);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword);

router.get('/me', requireAuth, me);
router.put('/profile', requireAuth, validate(updateProfileSchema), updateProfile);
router.put('/password', requireAuth, sensitiveLimiter, validate(changePasswordSchema), changePassword);

router.post('/addresses', requireAuth, validate(addressSchema), addAddress);
router.put('/addresses/:addressId', requireAuth, validate(addressUpdateSchema), updateAddress);
router.delete('/addresses/:addressId', requireAuth, deleteAddress);
router.patch('/addresses/:addressId/default', requireAuth, setDefaultAddress);

module.exports = router;
