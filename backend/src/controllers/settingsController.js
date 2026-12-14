const asyncHandler = require('../utils/asyncHandler');
const eligibilityService = require('../services/eligibilityService');
const { getSettings } = require('../services/settingsService');
const ApiError = require('../utils/ApiError');
const { updateSettings } = require('../services/settingsService');

const getConfig = asyncHandler(async (_req, res) => {
  res.json({ success: true, config: await eligibilityService.getPublicConfig() });
});

const getAdminSettings = asyncHandler(async (_req, res) => {
  const [settings, config] = await Promise.all([getSettings(), eligibilityService.getPublicConfig()]);
  res.json({
    success: true,
    settings: {
      purchasingEnabled: settings.purchasingEnabled,
      updatedAt: settings.updatedAt,
    },
    config,
  });
});

const updateAdminSettings = asyncHandler(async (req, res) => {
  if (req.body.purchasingEnabled && !eligibilityService.legalEligibilityVerified()) {
    throw new ApiError(
      403,
      'Ordering cannot be enabled until LEGAL_ELIGIBILITY_VERIFIED is set to true in the server environment after all licence, storage, transport and local permissions are verified.'
    );
  }

  const settings = await updateSettings(req.body, req.user._id);
  const config = await eligibilityService.getPublicConfig();
  res.json({
    success: true,
    message: req.body.purchasingEnabled
      ? 'Online ordering enabled for verified PIN codes.'
      : 'Online ordering paused.',
    settings: { purchasingEnabled: settings.purchasingEnabled, updatedAt: settings.updatedAt },
    config,
  });
});

module.exports = { getConfig, getAdminSettings, updateAdminSettings };
