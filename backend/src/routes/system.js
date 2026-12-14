const express = require('express');
const { getConfig } = require('../controllers/settingsController');

const router = express.Router();

router.get('/config', getConfig);

module.exports = router;
