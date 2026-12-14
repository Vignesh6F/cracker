const ApiError = require('../utils/ApiError');
const { getSettings } = require('./settingsService');

function legalEligibilityVerified() {
  return String(process.env.LEGAL_ELIGIBILITY_VERIFIED).toLowerCase() === 'true';
}

function codAllowedByEnv() {
  return String(process.env.ALLOW_COD).toLowerCase() === 'true';
}

function serviceablePincodes() {
  return String(process.env.SERVICEABLE_PINCODES || '')
    .split(',')
    .map((pin) => pin.trim())
    .filter((pin) => /^\d{6}$/.test(pin));
}

function isPincodeServiceable(pincode) {
  const list = serviceablePincodes();
  // An empty list intentionally blocks all deliveries. The business must list
  // PIN codes it has verified carrier and local permissions for.
  return list.includes(String(pincode || '').trim());
}

async function getPublicConfig() {
  const settings = await getSettings();
  const verified = legalEligibilityVerified();
  const purchasingEnabled = verified && settings.purchasingEnabled;
  const codAllowed = verified && settings.purchasingEnabled && codAllowedByEnv();
  const paymentProvider =
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET ? 'razorpay' : 'sandbox';

  let orderingMessage = 'Online ordering is open for verified serviceable PIN codes.';
  if (!verified) {
    orderingMessage =
      'Online ordering is paused while the business completes verification of applicable Indian explosives and fireworks licensing, storage, transport and local permissions. You can browse the catalogue and save items to your cart.';
  } else if (!settings.purchasingEnabled) {
    orderingMessage =
      'Online ordering is temporarily paused by the store team. Please check back soon.';
  }

  return {
    purchasingEnabled,
    legalEligibilityVerified: verified,
    adminEnabled: settings.purchasingEnabled,
    codAllowed,
    serviceablePincodes: serviceablePincodes(),
    deliveryFee: Number(process.env.DELIVERY_FEE || 99),
    freeDeliveryThreshold: Number(process.env.FREE_DELIVERY_THRESHOLD || 1500),
    maxOrderValue: Number(process.env.MAX_ORDER_VALUE || 25000),
    paymentProvider,
    orderingMessage,
    updatedAt: settings.updatedAt,
  };
}

/**
 * Hard gate for checkout and payments. Legal verification must be complete in
 * the environment AND the store team must have enabled ordering in the admin.
 */
async function assertOrderingAllowed() {
  const config = await getPublicConfig();
  if (!config.legalEligibilityVerified) {
    throw new ApiError(403, config.orderingMessage);
  }
  if (!config.purchasingEnabled) {
    throw new ApiError(403, config.orderingMessage);
  }
  return config;
}

module.exports = {
  getPublicConfig,
  assertOrderingAllowed,
  isPincodeServiceable,
  serviceablePincodes,
  legalEligibilityVerified,
  codAllowedByEnv,
};
