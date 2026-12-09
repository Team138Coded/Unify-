require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const authRoutes = require('./routes/auth');
const vendorRoutes = require('./routes/vendors');
const productRoutes = require('./routes/products');
const userRoutes = require('./routes/users');
const recommendationRoutes = require('./routes/recommendations');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(helmet());

// Rate limiter: 100 requests per 15 minutes per IP, stricter on /api/auth
const globalLimiter = rateLimit({ max: 100, windowMs: 15 * 60 * 1000, message: 'Too many requests, please try again later.' });
const authLimiter = rateLimit({ max: 10, windowMs: 15 * 60 * 1000, message: 'Too many auth attempts, please try again later.' });

app.use('/api', globalLimiter);
app.use('/api/auth', authLimiter);

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err.message));

app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/recommendations', recommendationRoutes);

// --- Validation middleware using express-validator ---

const { body, param, query, matchedData, validationResult } = require('express-validator');

// Auth validation rules
const validateRegister = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
  body('role').isIn(['buyer', 'vendor']).withMessage('Role must be buyer or vendor'),
];

const validateLogin = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
];

// Vendor creation validation
const validateCreateVendor = [
  body('shopName').notEmpty().withMessage('Shop name required'),
  body('category').isIn(['food', 'clothing', 'embroidery', 'clay', 'freelance', 'crafts', 'other']).withMessage('Invalid category'),
  body('city').notEmpty().withMessage('City required'),
];

// Product creation validation
const validateCreateProduct = [
  body('name').notEmpty().withMessage('Product name required'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be positive'),
  body('category').notEmpty().withMessage('Category required'),
  body('tags').isArray().withMessage('Tags must be an array'),
];

// Validation error handler
app.use((err, req, res, next) => {
  if (err.array) {
    const errors = err.array();
    return res.status(400).json({ message: errors.map(e => e.msg).join(', ') });
  }
  // Check for express-validator errors
  if (req.validationErrors) {
    const errors = req.validationErrors();
    if (errors) {
      return res.status(400).json({ message: errors.map(e => e.msg).join(', ') });
    }
  }
  next(err);
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/recommendations', recommendationRoutes);

// --- Global error handlers ---

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
