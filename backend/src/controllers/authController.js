const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const toSafeUser = require('../utils/toSafeUser');
const { signToken } = require('../middleware/auth');
const emailService = require('../services/emailService');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, phone, passwordHash, role: 'customer' });
  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Welcome to Agniya. Your account is ready.',
    token,
    user: toSafeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !user.isActive) throw new ApiError(401, 'Incorrect email or password.');

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) throw new ApiError(401, 'Incorrect email or password.');

  const token = signToken(user);
  res.json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: toSafeUser(user),
  });
});

const logout = asyncHandler(async (_req, res) => {
  // JWTs are stateless; the client removes the token. Rotate JWT_SECRET to
  // invalidate every active session if required.
  res.json({ success: true, message: 'Signed out.' });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: toSafeUser(req.user) });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'Account not found.');
  if (typeof req.body.name === 'string') user.name = req.body.name;
  if (typeof req.body.phone === 'string') user.phone = req.body.phone;
  await user.save();
  res.json({ success: true, message: 'Profile updated.', user: toSafeUser(user) });
});

const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'Account not found.');
  const matches = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
  if (!matches) throw new ApiError(400, 'Your current password is incorrect.');
  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  res.json({ success: true, message: 'Password updated successfully.' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  const genericMessage =
    'If an account exists for that email, a password reset link has been sent.';

  if (!user || !user.isActive) {
    return res.json({ success: true, message: genericMessage });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetTokenHash = hashToken(rawToken);
  user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  const result = await emailService.sendPasswordReset({ to: user.email, token: rawToken });

  return res.json({
    success: true,
    message: genericMessage,
    // Dev convenience only; never exposed in production.
    ...(process.env.NODE_ENV !== 'production' ? { resetToken: rawToken, previewUrl: result.previewUrl } : {}),
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    resetTokenHash: hashToken(req.body.token),
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires');

  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired.');

  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Password reset. You can now sign in with your new password.' });
});

const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'Account not found.');
  if (user.addresses.length >= 8) throw new ApiError(400, 'You can save up to 8 addresses.');

  const makeDefault = req.body.isDefault || user.addresses.length === 0;
  if (makeDefault) user.addresses.forEach((address) => (address.isDefault = false));
  user.addresses.push({ ...req.body, isDefault: makeDefault });
  await user.save();
  res.status(201).json({ success: true, message: 'Address saved.', addresses: toSafeUser(user).addresses });
});

const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'Account not found.');
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, 'Address not found.');

  const fields = ['label', 'fullName', 'phone', 'line1', 'line2', 'city', 'state', 'pincode'];
  fields.forEach((field) => {
    if (typeof req.body[field] === 'string') address[field] = req.body[field];
  });

  if (req.body.isDefault) {
    user.addresses.forEach((entry) => (entry.isDefault = false));
    address.isDefault = true;
  }
  await user.save();
  res.json({ success: true, message: 'Address updated.', addresses: toSafeUser(user).addresses });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'Account not found.');
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, 'Address not found.');

  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && user.addresses.length) user.addresses[0].isDefault = true;
  await user.save();
  res.json({ success: true, message: 'Address removed.', addresses: toSafeUser(user).addresses });
});

const setDefaultAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'Account not found.');
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, 'Address not found.');
  user.addresses.forEach((entry) => (entry.isDefault = String(entry._id) === String(address._id)));
  await user.save();
  res.json({ success: true, message: 'Default address updated.', addresses: toSafeUser(user).addresses });
});

module.exports = {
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
};
