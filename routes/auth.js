const express = require('express');
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const {
  handleValidation,
  nameRule,
  emailRule,
  passwordRule,
  roleRule,
} = require('../middleware/validate');

const router = express.Router();

const validateRegister = [
  nameRule('name'),
  emailRule('email'),
  passwordRule('password'),
  // Never allow self-assigned admins: anything other than buyer/vendor is rejected.
  roleRule(),
  handleValidation,
];

const validateLogin = [
  emailRule('email'),
  body('password')
    .exists({ values: 'falsy' })
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text'),
  handleValidation,
];

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', protect, me);

module.exports = router;
