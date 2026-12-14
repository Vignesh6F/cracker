const express = require('express');
const { initiate, confirmSandbox, verify } = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');
const { sensitiveLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.use(requireAuth);

router.post('/:orderNumber/initiate', sensitiveLimiter, initiate);
router.post('/:orderNumber/confirm-sandbox', sensitiveLimiter, confirmSandbox);
router.post('/verify', sensitiveLimiter, verify);

module.exports = router;
