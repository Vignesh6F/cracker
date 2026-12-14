const express = require('express');
const { subscribe } = require('../controllers/newsletterController');
const { newsletterSchema } = require('../utils/schemas');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.post('/subscribe', authLimiter, validate(newsletterSchema), subscribe);

module.exports = router;
