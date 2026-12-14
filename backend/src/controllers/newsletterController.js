const Newsletter = require('../models/Newsletter');
const asyncHandler = require('../utils/asyncHandler');

const subscribe = asyncHandler(async (req, res) => {
  const email = req.body.email;
  const existing = await Newsletter.findOne({ email });
  if (existing) {
    if (!existing.active) {
      existing.active = true;
      await existing.save();
      return res.json({ success: true, message: 'Welcome back! You are subscribed again.' });
    }
    return res.json({ success: true, message: 'You are already on the festive list.' });
  }
  await Newsletter.create({ email });
  res.status(201).json({
    success: true,
    message: 'You are on the list! Festive edits and offers will arrive in your inbox.',
  });
});

module.exports = { subscribe };
