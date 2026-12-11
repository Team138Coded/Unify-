const express = require('express');
const { body } = require('express-validator');
const {
  getProfile,
  updateProfile,
  updateOnboardingTags,
  changePassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const {
  INTEREST_TAGS,
  handleValidation,
  nameRule,
  passwordRule,
  phoneRule,
  cityRule,
  deliveryAddressRule,
} = require('../middleware/validate');

const router = express.Router();

const validateProfile = [
  nameRule('name', { optional: true }),
  phoneRule('phone', { optional: true }),
  cityRule({ optional: true }),
  deliveryAddressRule(),
  body('avatar')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Avatar must be a URL or path')
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Avatar must be 500 characters or fewer'),
  handleValidation,
];

const validateOnboardingTags = [
  body('tags')
    .exists()
    .withMessage('tags is required')
    .bail()
    .isArray({ max: INTEREST_TAGS.length })
    .withMessage(`tags must be an array of up to ${INTEREST_TAGS.length} interests`)
    .bail()
    .custom((tags) => tags.every((tag) => INTEREST_TAGS.includes(tag)))
    .withMessage(`Each tag must be one of: ${INTEREST_TAGS.join(', ')}`),
  handleValidation,
];

const validatePasswordChange = [
  body('oldPassword')
    .exists({ values: 'falsy' })
    .withMessage('Current password is required')
    .bail()
    .isString()
    .withMessage('Current password must be text'),
  passwordRule('newPassword'),
  handleValidation,
];

// @route   GET /api/users/profile
// @desc    Get the signed-in user (no password)
// @access  Private
router.get('/profile', protect, getProfile);

// @route   PUT /api/users/profile
// @desc    Update name, phone, city, delivery address and avatar
// @access  Private
router.put('/profile', protect, validateProfile, updateProfile);

// @route   PUT /api/users/onboarding-tags
// @desc    Save the categories used by the recommendation engine
// @access  Private
router.put('/onboarding-tags', protect, validateOnboardingTags, updateOnboardingTags);

// @route   PUT /api/users/change-password
// @desc    Change the password after verifying the current one
// @access  Private
router.put('/change-password', protect, validatePasswordChange, changePassword);

module.exports = router;
