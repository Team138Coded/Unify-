const { body, validationResult } = require('express-validator');

// Keep these lists in sync with models/Vendor.js and client/src/lib/categories.js.
const CATEGORIES = ['food', 'clothing', 'embroidery', 'clay', 'freelance', 'crafts', 'other'];
const INTEREST_TAGS = ['food', 'clothing', 'embroidery', 'clay', 'freelance', 'crafts'];
const BUSINESS_TYPES = ['individual_home', 'cottage_workshop', 'registered_business'];

// 0301-2345678, 03012345678 or +923012345678
const PAK_CONTACT_REGEX = /^(03\d{2}-?\d{7}|\+923\d{9})$/;
const CNIC_REGEX = /^\d{5}-\d{7}-\d{1}$/;
const PERSON_NAME_REGEX = /^[A-Za-z ]+$/;
const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

// Turns express-validator results into a field-level 400 payload:
// { message, errors: [{ field, message }] }
const handleValidation = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result
    .array({ onlyFirstError: true })
    .map((error) => ({ field: error.path || error.param, message: error.msg }));

  return res.status(400).json({ message: errors[0].message, errors });
};

const nameRule = (field = 'name', { optional = false } = {}) => {
  const chain = body(field);
  if (optional) chain.optional();
  return chain
    .exists({ values: 'falsy' })
    .withMessage('Name is required')
    .bail()
    .isString()
    .withMessage('Name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .bail()
    .matches(PERSON_NAME_REGEX)
    .withMessage('Name can only contain letters and spaces');
};

const emailRule = (field = 'email', { optional = false } = {}) => {
  const chain = body(field);
  if (optional) chain.optional();
  return chain
    .exists({ values: 'falsy' })
    .withMessage('Email is required')
    .bail()
    .isString()
    .withMessage('Email must be text')
    .bail()
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage('Enter a valid email address');
};

const passwordRule = (field = 'password') =>
  body(field)
    .exists({ values: 'falsy' })
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters')
    .bail()
    .matches(/[A-Z]/)
    .withMessage('Password must include at least one uppercase letter')
    .bail()
    .matches(/[a-z]/)
    .withMessage('Password must include at least one lowercase letter')
    .bail()
    .matches(/\d/)
    .withMessage('Password must include at least one number');

const usernameRule = ({ optional = false } = {}) => {
  const chain = body('username');
  if (optional) chain.optional({ values: 'falsy' });
  return chain
    .exists({ values: 'falsy' })
    .withMessage('Username is required')
    .bail()
    .isString()
    .withMessage('Username must be text')
    .bail()
    .trim()
    .toLowerCase()
    .matches(USERNAME_REGEX)
    .withMessage('Username must be 3 to 20 lowercase letters, numbers or underscores');
};

const roleRule = () =>
  body('role')
    .optional({ values: 'falsy' })
    .isIn(['buyer', 'vendor'])
    .withMessage("Role must be either 'buyer' or 'vendor'");

const shopNameRule = ({ optional = false } = {}) => {
  const chain = body('shopName');
  if (optional) chain.optional();
  return chain
    .exists({ values: 'falsy' })
    .withMessage('Shop name is required')
    .bail()
    .isString()
    .withMessage('Shop name must be text')
    .bail()
    .trim()
    .isLength({ min: 3, max: 60 })
    .withMessage('Shop name must be between 3 and 60 characters');
};

const cityRule = ({ optional = false } = {}) => {
  const chain = body('city');
  if (optional) chain.optional();
  return chain
    .exists({ values: 'falsy' })
    .withMessage('City is required')
    .bail()
    .isString()
    .withMessage('City must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('City must be between 2 and 60 characters');
};

const categoryRule = ({ optional = false } = {}) => {
  const chain = body('category');
  if (optional) chain.optional();
  return chain.isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`);
};

const phoneRule = (field = 'phone', { optional = false } = {}) => {
  const chain = body(field);
  if (optional) chain.optional({ values: 'falsy' });
  else
    chain
      .exists({ values: 'falsy' })
      .withMessage('Phone number is required')
      .bail();
  return chain
    .isString()
    .withMessage('Phone number must be text')
    .bail()
    .customSanitizer((value) => String(value).replace(/[\s()]/g, ''))
    .matches(PAK_CONTACT_REGEX)
    .withMessage('Enter a valid Pakistani number, e.g. 0301-2345678 or +923012345678');
};

const contactNumberRule = ({ optional = true } = {}) =>
  phoneRule('contactNumber', { optional });

const whatsappNumberRule = ({ optional = true } = {}) =>
  phoneRule('whatsappNumber', { optional });

const fullAddressRule = ({ optional = false } = {}) => {
  const chain = body('fullAddress');
  if (optional) chain.optional({ values: 'falsy' });
  else
    chain
      .exists({ values: 'falsy' })
      .withMessage('Full address is required')
      .bail();
  return chain
    .isString()
    .withMessage('Full address must be text')
    .bail()
    .trim()
    .isLength({ min: 10, max: 300 })
    .withMessage('Full address must be between 10 and 300 characters');
};

const cnicRule = ({ optional = true } = {}) => {
  const chain = body('cnic');
  if (optional) chain.optional({ values: 'falsy' });
  return chain
    .isString()
    .withMessage('CNIC must be text')
    .bail()
    .trim()
    .matches(CNIC_REGEX)
    .withMessage('CNIC must look like 12345-1234567-1');
};

const businessTypeRule = ({ optional = true } = {}) => {
  const chain = body('businessType');
  if (optional) chain.optional({ values: 'falsy' });
  return chain
    .isIn(BUSINESS_TYPES)
    .withMessage(`Business type must be one of: ${BUSINESS_TYPES.join(', ')}`);
};

const deliveryAddressRule = ({ optional = true } = {}) => {
  const chain = body('deliveryAddress');
  if (optional) chain.optional({ values: 'falsy' });
  else
    chain
      .exists({ values: 'falsy' })
      .withMessage('Delivery address is required')
      .bail();
  return chain
    .isString()
    .withMessage('Delivery address must be text')
    .bail()
    .trim()
    .isLength({ min: 5, max: 300 })
    .withMessage('Delivery address must be between 5 and 300 characters');
};

const descriptionRule = ({ optional = true, max = 1000 } = {}) => {
  const chain = body('description');
  if (optional) chain.optional({ values: 'falsy' });
  return chain
    .isString()
    .withMessage('Description must be text')
    .bail()
    .trim()
    .isLength({ max })
    .withMessage(`Description must be ${max} characters or fewer`);
};

const productNameRule = ({ optional = false } = {}) => {
  const chain = body('name');
  if (optional) chain.optional();
  return chain
    .exists({ values: 'falsy' })
    .withMessage('Product name is required')
    .bail()
    .isString()
    .withMessage('Product name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Product name must be between 2 and 80 characters');
};

const priceRule = ({ optional = false } = {}) => {
  const chain = body('price');
  if (optional) chain.optional();
  return chain
    .exists()
    .withMessage('Price is required')
    .bail()
    .toFloat()
    .isFloat({ gt: 0 })
    .withMessage('Price must be a positive number in PKR');
};

const inStockRule = () =>
  body('inStock')
    .optional({ values: 'falsy' })
    .customSanitizer((value) => ['true', '1', 'on', 'yes'].includes(String(value).toLowerCase()))
    .isBoolean()
    .withMessage('In stock must be true or false');

// Multipart forms send tags as a comma-separated string; JSON clients send an array.
const tagsRule = () =>
  body('tags')
    .optional({ values: 'falsy' })
    .customSanitizer((value) => {
      const list = Array.isArray(value) ? value : String(value).split(',');
      return [...new Set(list.map((tag) => String(tag).trim()).filter(Boolean))];
    })
    .isArray({ max: 10 })
    .withMessage('Tags must be an array or a comma-separated list of up to 10 tags')
    .bail()
    .custom((tags) => tags.every((tag) => String(tag).length <= 24))
    .withMessage('Each tag must be 24 characters or fewer');

module.exports = {
  CATEGORIES,
  INTEREST_TAGS,
  BUSINESS_TYPES,
  PAK_CONTACT_REGEX,
  CNIC_REGEX,
  USERNAME_REGEX,
  handleValidation,
  nameRule,
  usernameRule,
  emailRule,
  passwordRule,
  roleRule,
  shopNameRule,
  cityRule,
  categoryRule,
  contactNumberRule,
  phoneRule,
  whatsappNumberRule,
  fullAddressRule,
  cnicRule,
  businessTypeRule,
  deliveryAddressRule,
  descriptionRule,
  productNameRule,
  priceRule,
  inStockRule,
  tagsRule,
};
