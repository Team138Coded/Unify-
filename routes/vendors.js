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

const router = express.Router();

// @route   POST /api/vendors
// @desc    Create a vendor shop
// @access  Private (vendor/admin only)
router.post('/', protect, createVendor);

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
router.put('/:id', protect, attachVendor, updateVendor);

// @route   POST /api/vendors/:id/cover
// @desc    Upload vendor cover image
// @access  Private (owner/admin only)
router.post('/:id/cover', protect, attachVendor, coverUpload, uploadVendorCover);

module.exports = router;
