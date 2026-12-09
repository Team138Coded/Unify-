const express = require('express');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadImages,
  attachProduct,
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/products
// @desc    Create a product with up to 4 images
// @access  Private (vendor/admin only)
router.post('/', protect, uploadImages, createProduct);

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get('/', getProducts);

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Public
router.get('/:id', getProductById);

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (owner only)
router.put('/:id', protect, attachProduct, uploadImages, updateProduct);

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (owner only)
router.delete('/:id', protect, attachProduct, deleteProduct);

module.exports = router;
