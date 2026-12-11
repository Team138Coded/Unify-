const express = require('express');
const { param } = require('express-validator');
const {
  createVendor,
  getVendors,
  getMyVendor,
  getVendorById,
  updateVendor,
  uploadVendorCover,
  attachVendor,
  coverUpload,
  verificationProofUpload,
} = require('../controllers/vendorController');
const { protect, requireRole } = require('../middleware/auth');
const {
  handleValidation,
  shopNameRule,
  cityRule,
  categoryRule,
  contactNumberRule,
  descriptionRule,
  fullAddressRule,
  cnicRule,
  businessTypeRule,
  whatsappNumberRule,
} = require('../middleware/validate');

const router = express.Router();

const validateCreateVendor = [
  shopNameRule(),
  categoryRule(),
  cityRule(),
  contactNumberRule(),
  fullAddressRule({ optional: true }),
  cnicRule({ optional: true }),
  businessTypeRule({ optional: true }),
  whatsappNumberRule(),
  descriptionRule({ optional: true, max: 1000 }),
  handleValidation,
];

const validateUpdateVendor = [
  shopNameRule({ optional: true }),
  categoryRule({ optional: true }),
  cityRule({ optional: true }),
  contactNumberRule(),
  fullAddressRule({ optional: true }),
  cnicRule({ optional: true }),
  businessTypeRule({ optional: true }),
  whatsappNumberRule(),
  descriptionRule({ optional: true, max: 1000 }),
  handleValidation,
];

const validateVendorId = [
  param('id').isMongoId().withMessage('Invalid vendor ID'),
  handleValidation,
];

// @route   POST /api/vendors
// @desc    Create a vendor shop (one per account) with an optional verification proof image
// @access  Private (vendor/admin only)
router.post(
  '/',
  protect,
  requireRole('vendor', 'admin'),
  verificationProofUpload,
  validateCreateVendor,
  createVendor
);

// @route   GET /api/vendors
// @desc    Get all vendors with filters
// @access  Public
router.get('/', getVendors);

// @route   GET /api/vendors/mine
// @desc    Get the shop owned by the signed-in user
// @access  Private
router.get('/mine', protect, getMyVendor);

// @route   GET /api/vendors/:id
// @desc    Get vendor by ID
// @access  Public
router.get('/:id', validateVendorId, getVendorById);

// @route   PUT /api/vendors/:id
// @desc    Update vendor shop
// @access  Private (owner/admin only)
router.put(
  '/:id',
  protect,
  requireRole('vendor', 'admin'),
  validateVendorId,
  attachVendor,
  verificationProofUpload,
  validateUpdateVendor,
  updateVendor
);

// @route   POST /api/vendors/:id/cover
// @desc    Upload vendor cover image
// @access  Private (owner/admin only)
router.post(
  '/:id/cover',
  protect,
  validateVendorId,
  attachVendor,
  coverUpload,
  uploadVendorCover
);

module.exports = router;
