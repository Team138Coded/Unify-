const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const { applyCategoryFilter } = require('../utils/filters');
const { upload, toImageUrls } = require('../utils/upload');

const uploadImages = upload.array('images', 4); // Allow up to 4 images

// Multipart form fields arrive as strings, so "false" must not become Boolean("false").
const parseBoolean = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  return ['true', '1', 'on', 'yes'].includes(String(value).toLowerCase());
};

const createProduct = async (req, res) => {
  try {
    if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only vendors and admins can create products' });
    }
    const vendor = await Vendor.findOne({ owner: req.user._id });
    if (!vendor) {
      return res.status(400).json({ message: 'Create your shop before adding products' });
    }

    const { name, description, price, category, tags, inStock } = req.body;

    // Parse tags from comma-separated string if provided
    let parsedTags = [];
    if (tags) {
      parsedTags = tags.split(',').map((tag) => tag.trim()).filter((tag) => tag);
    }

    const images = await toImageUrls(req.files);

    const product = await Product.create({
      vendor: vendor._id,
      name,
      description: description || '',
      price: Number(price),
      images,
      category: category || vendor.category,
      tags: parsedTags,
      inStock: parseBoolean(inStock) ?? true,
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const { vendorId, category, search, minPrice, maxPrice, page } = req.query;
    let filter = {};

    if (vendorId) filter.vendor = vendorId;
    applyCategoryFilter(filter, category);
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }
    if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
    if (maxPrice) {
      if (!filter.price) filter.price = {};
      filter.price.$lte = Number(maxPrice);
    }

    const pageNum = parseInt(page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (pageNum - 1) * limit;

    const products = await Product.find(filter)
      .populate('vendor', 'shopName city')
      .skip(skip)
      .limit(limit);
    const total = await Product.countDocuments(filter);

    res.json({ products, total, page: pageNum, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'vendor',
      'shopName city coverImage contactNumber'
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ owner: req.user._id });
    if (!vendor || vendor._id.toString() !== req.product.vendor.toString()) {
      return res.status(403).json({ message: 'Not authorized - only the shop owner can update' });
    }
    const { name, description, price, category, tags, inStock } = req.body;

    let parsedTags = [];
    if (Array.isArray(tags)) {
      parsedTags = tags.map((tag) => String(tag).trim()).filter(Boolean);
    } else if (tags) {
      parsedTags = tags.split(',').map((tag) => tag.trim()).filter((tag) => tag);
    }

    const updates = {
      name,
      description: description || '',
      price: price ? Number(price) : undefined,
      category: category || '',
      tags: parsedTags,
      inStock: parseBoolean(inStock),
    };

    if (req.files && req.files.length) {
      updates.images = await toImageUrls(req.files);
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ owner: req.user._id });
    if (!vendor || vendor._id.toString() !== req.product.vendor.toString()) {
      return res.status(403).json({ message: 'Not authorized - only the shop owner can delete' });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Middleware to attach product for update/delete operations
const attachProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    req.product = product;
    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createProduct, getProducts, getProductById, updateProduct, deleteProduct, uploadImages, attachProduct };
