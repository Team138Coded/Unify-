const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // Validation already guaranteed buyer/vendor only; default to buyer when omitted.
    const role = req.body.role === 'vendor' ? 'vendor' : 'buyer';

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        message: 'That email is already registered',
        errors: [{ field: 'email', message: 'That email is already registered' }],
      });
    }

    const user = await User.create({ name, email, password, role });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        message: 'That email is already registered',
        errors: [{ field: 'email', message: 'That email is already registered' }],
      });
    }
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      // Deliberately generic so account existence is never leaked.
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, me };
