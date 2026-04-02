const express = require('express');
const router = express.Router();
const { getRecommendations } = require('./recommendation.controller');
const { authenticate, authorize } = require('../../middleware/auth');

router.get('/', authenticate, authorize('admin'), getRecommendations);

module.exports = router;
