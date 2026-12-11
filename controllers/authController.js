const fs = require('fs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const { toImageUrls } = require('../utils/upload');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

const rejection = (field, message) => ({
  status: 400,
  body: { message, errors: [{ field, message }] },
});

const removeUploadedFile = (file) => {
  if (!file?.path) return;
  try {
    fs.unlinkSync(file.path);
  } catch {
    // The file may already be gone; registration itself is what matters.
  }
};

const register = async (req, res, next) => {
  const role = req.body.role === 'vendor' ? 'vendor' : 'buyer';
  const {
    name,
    email,
    password,
    username,
    phone,
    city,
    deliveryAddress,
    shopName,
    businessType,
    category,
    contactNumber,
    whatsappNumber,
    fullAddress,
    cnic,
  } = req.body;

  let createdUser = null;

  try {
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      const { body, status } = rejection('email', 'That email is already registered');
      return res.status(status).json(body);
    }

    if (role === 'buyer') {
      const existingUsername = await User.findOne({ username });
      if (existingUsername) {
        const { body, status } = rejection('username', 'That username is already taken');
        return res.status(status).json(body);
      }
    }

    const userData = { name, email, password, role };
    if (role === 'buyer') {
      userData.username = username;
      userData.phone = phone;
      userData.city = city;
      userData.deliveryAddress = deliveryAddress;
    } else {
      // The shop contact number is also the owner's phone.
      userData.phone = contactNumber;
      userData.city = city;
    }

    const user = await User.create(userData);
    createdUser = user;

    if (role === 'buyer') {
      return res.status(201).json({ token: signToken(user), user: publicUser(user) });
    }

    const proofUrls = req.file ? await toImageUrls([req.file]) : [];

    const vendor = await Vendor.create({
      owner: user._id,
      shopName,
      category,
      city,
      businessType,
      fullAddress,
      contactNumber,
      whatsappNumber: whatsappNumber || '',
      cnic,
      verificationProofUrl: proofUrls[0] || '',
      verificationStatus: 'pending',
    });

    return res.status(201).json({ token: signToken(user), user: publicUser(user), vendor });
  } catch (err) {
    // Keep the account and shop in step: drop the half-made account and file.
    if (createdUser) {
      await User.deleteOne({ _id: createdUser._id }).catch(() => {});
    }
    removeUploadedFile(req.file);

    if (err.code === 11000) {
      const field = err.keyPattern?.username ? 'username' : 'email';
      const message =
        field === 'username' ? 'That username is already taken' : 'That email is already registered';
      const { body, status } = rejection(field, message);
      return res.status(status).json(body);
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
