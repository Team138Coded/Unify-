const express = require('express');
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { upload } = require('../utils/upload');
const {
  handleValidation,
  nameRule,
  usernameRule,
  emailRule,
  passwordRule,
  roleRule,
  phoneRule,
  cityRule,
  deliveryAddressRule,
  shopNameRule,
  businessTypeRule,
  categoryRule,
  contactNumberRule,
  whatsappNumberRule,
  fullAddressRule,
  cnicRule,
} = require('../middleware/validate');

const router = express.Router();

// One endpoint, two field sets: buyers create a shopping profile, vendors create
// their account and shop profile together in a single request.
const commonRules = [
  nameRule('name'),
  emailRule('email'),
  passwordRule('password'),
  // Never allow self-assigned admins: anything other than buyer/vendor is rejected.
  roleRule(),
  handleValidation,
];

const buyerRules = [
  usernameRule(),
  phoneRule('phone'),
  cityRule(),
  deliveryAddressRule({ optional: false }),
  handleValidation,
];

const vendorRules = [
  shopNameRule(),
  businessTypeRule({ optional: false }),
  categoryRule(),
  cityRule(),
  fullAddressRule({ optional: false }),
  contactNumberRule({ optional: false }),
  whatsappNumberRule(),
  cnicRule({ optional: false }),
  handleValidation,
];

// Runs only the rule set that belongs to the posted role.
const runRoleRules = (req, res, next) => {
  const rules = req.body.role === 'vendor' ? vendorRules : buyerRules;
  let index = 0;

  const step = (err) => {
    if (err) return next(err);
    if (index >= rules.length) return next();
    return rules[index++](req, res, step);
  };

  return step();
};

const validateRegister = [...commonRules, runRoleRules];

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

// @route   POST /api/auth/register
// @desc    Create a buyer account, or a vendor account plus its shop profile
// @access  Public
router.post('/register', upload.single('verificationProof'), validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', protect, me);

module.exports = router;
