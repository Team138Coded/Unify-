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
const { body, param } = require('express-validator');

const router = express.Router();

// Validation middleware for create product
const validateCreateProduct = [
  body('name').notEmpty().withMessage('Product name required'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be positive'),
  body('category').notEmpty().withMessage('Category required'),
  body('tags').isArray().withMessage('Tags must be an array'),
];

// Validation middleware for update product
const validateUpdateProduct = [
  body('name').optional().notEmpty().withMessage('Product name cannot be empty'),
  body('price')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Price must be positive'),
  body('category').optional().notEmpty().withMessage('Category cannot be empty'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
];

// @route   POST /api/products
// @desc    Create a product with up to 4 images
// @access  Private (vendor/admin only)
router.post(
  '/',
  protect,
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
router.get('/:id', getProductById);

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (owner only)
router.put(
  '/:id',
  protect,
  param('id').isMongoId().withMessage('Invalid product ID'),
  attachProduct,
  validateUpdateProduct,
  updateProduct
);

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (owner only)
router.delete(
  '/:id',
  protect,
  param('id').isMongoId().withMessage('Invalid product ID'),
  attachProduct,
  deleteProduct
);

module.exports = router;
