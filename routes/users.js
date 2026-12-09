const express = require('express');
const {
  getProfile,
  updateProfile,
  updateOnboardingTags,
  changePassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get the signed-in user (no password)
// @access  Private
router.get('/profile', protect, getProfile);

// @route   PUT /api/users/profile
// @desc    Update name and avatar
// @access  Private
router.put('/profile', protect, updateProfile);

// @route   PUT /api/users/onboarding-tags
// @desc    Save the categories used by the recommendation engine
// @access  Private
router.put('/onboarding-tags', protect, updateOnboardingTags);

// @route   PUT /api/users/change-password
// @desc    Change the password after verifying the current one
// @access  Private
router.put('/change-password', protect, changePassword);

module.exports = router;
