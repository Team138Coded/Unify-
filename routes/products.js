const express = require('express');
const { param } = require('express-validator');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadImages,
  attachProduct,
} = require('../controllers/productController');
const { protect, requireRole } = require('../middleware/auth');
const {
  handleValidation,
  productNameRule,
  priceRule,
  categoryRule,
  descriptionRule,
  tagsRule,
  inStockRule,
} = require('../middleware/validate');

const router = express.Router();

const validateCreateProduct = [
  productNameRule(),
  priceRule(),
  categoryRule(),
  descriptionRule({ optional: true, max: 2000 }),
  tagsRule(),
  inStockRule(),
  handleValidation,
];

const validateUpdateProduct = [
  productNameRule({ optional: true }),
  priceRule({ optional: true }),
  categoryRule({ optional: true }),
  descriptionRule({ optional: true, max: 2000 }),
  tagsRule(),
  inStockRule(),
  handleValidation,
];

const validateProductId = [
  param('id').isMongoId().withMessage('Invalid product ID'),
  handleValidation,
];

// @route   POST /api/products
// @desc    Create a product with up to 4 images
// @access  Private (vendor/admin only)
router.post(
  '/',
  protect,
  requireRole('vendor', 'admin'),
  uploadImages,
  validateCreateProduct,
  createProduct
);

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get('/', getProducts);

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Public
router.get('/:id', validateProductId, getProductById);

// @route   PUT /api/products/:id
// @desc    Update product (multipart form so images can be replaced)
// @access  Private (shop owner only)
router.put(
  '/:id',
  protect,
  requireRole('vendor', 'admin'),
  uploadImages,
  validateProductId,
  attachProduct,
  validateUpdateProduct,
  updateProduct
);

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (shop owner only)
router.delete(
  '/:id',
  protect,
  requireRole('vendor', 'admin'),
  validateProductId,
  attachProduct,
  deleteProduct
);

module.exports = router;
