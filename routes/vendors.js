const express = require('express');
const {
  createVendor,
  getVendors,
  getMyVendor,
  getVendorById,
  updateVendor,
  uploadVendorCover,
  attachVendor,
  coverUpload,
} = require('../controllers/vendorController');
const { protect } = require('../middleware/auth');
const { body, param } = require('express-validator');

const router = express.Router();

// Validation middleware for create vendor
const validateCreateVendor = [
  body('shopName').notEmpty().withMessage('Shop name required'),
  body('category').isIn(['food', 'clothing', 'embroidery', 'clay', 'freelance', 'crafts', 'other']).withMessage('Invalid category'),
  body('city').notEmpty().withMessage('City required'),
];

// Validation middleware for update vendor
const validateUpdateVendor = [
  body('shopName').optional().notEmpty().withMessage('Shop name cannot be empty'),
  body('category')
    .optional()
    .isIn(['food', 'clothing', 'embroidery', 'clay', 'freelance', 'crafts', 'other'])
    .withMessage('Invalid category'),
  body('city').optional().notEmpty().withMessage('City cannot be empty'),
];

// @route   POST /api/vendors
// @desc    Create a vendor shop
// @access  Private (vendor/admin only)
router.post(
  '/',
  protect,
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
router.get('/:id', getVendorById);

// @route   PUT /api/vendors/:id
// @desc    Update vendor shop
// @access  Private (owner/admin only)
router.put(
  '/:id',
  protect,
  validateUpdateVendor,
  updateVendor
);

// @route   POST /api/vendors/:id/cover
// @desc    Upload vendor cover image
// @access  Private (owner/admin only)
router.post(
  '/:id/cover',
  protect,
  param('id').isMongoId().withMessage('Invalid vendor ID'),
  attachVendor,
  coverUpload,
  uploadVendorCover
);

module.exports = router;
