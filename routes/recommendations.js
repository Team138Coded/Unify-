const express = require('express');
const { getRecommendations, trackView } = require('../controllers/recommendationController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/recommendations
// @desc    Vendors recommended for the signed-in user (popular fallback for guests)
// @access  Public (optional auth)
router.get('/', optionalAuth, getRecommendations);

// @route   POST /api/recommendations/track
// @desc    Record a vendor view for the recommendation engine
// @access  Private
router.post('/track', protect, trackView);

module.exports = router;
