const Settings = require('../models/Settings');

const SETTINGS_KEY = 'global';

async function getSettings() {
  let settings = await Settings.findOne({ key: SETTINGS_KEY });
  if (!settings) {
    settings = await Settings.create({ key: SETTINGS_KEY, purchasingEnabled: false });
  }
  return settings;
}

async function updateSettings(patch, userId) {
  const settings = await getSettings();
  if (typeof patch.purchasingEnabled === 'boolean') {
    settings.purchasingEnabled = patch.purchasingEnabled;
  }
  settings.updatedBy = userId;
  await settings.save();
  return settings;
}

module.exports = { getSettings, updateSettings };
