const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

async function resolveUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token) return null;

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
  if (!payload?.sub) return null;
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) return null;
  return user;
}

/** Requires a valid JWT and attaches the user document to req.user. */
const requireAuth = asyncHandler(async (req, _res, next) => {
  const user = await resolveUser(req);
  if (!user) throw new ApiError(401, 'Your session has expired. Please sign in again.');
  req.user = user;
  next();
});

/** Attaches req.user when a token is present but never blocks the request. */
const optionalAuth = asyncHandler(async (req, _res, next) => {
  req.user = await resolveUser(req);
  next();
});

/** Requires an authenticated admin account. */
const requireAdmin = asyncHandler(async (req, _res, next) => {
  const user = await resolveUser(req);
  if (!user) throw new ApiError(401, 'Please sign in to continue.');
  if (user.role !== 'admin') throw new ApiError(403, 'Admin access required.');
  req.user = user;
  next();
});

function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

module.exports = { requireAuth, optionalAuth, requireAdmin, signToken };
