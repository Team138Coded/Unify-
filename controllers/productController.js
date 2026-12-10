const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const { applyCategoryFilter } = require('../utils/filters');
const { upload, toImageUrls } = require('../utils/upload');

const uploadImages = upload.array('images', 4); // Allow up to 4 images

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Multipart forms send tags as a string; validators may already have turned them into an array.
const parseTags = (value) => {
  if (value === undefined || value === null || value === '') return [];
  const list = Array.isArray(value) ? value : String(value).split(',');
  return [...new Set(list.map((tag) => String(tag).trim()).filter(Boolean))];
};

// The signed-in user must own the shop that the product belongs to.
const findOwnedVendor = (user) => Vendor.findOne({ owner: user._id });

const createProduct = async (req, res, next) => {
  try {
    if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only vendors and admins can create products' });
    }

    const vendor = await findOwnedVendor(req.user);
    if (!vendor) {
      return res.status(400).json({ message: 'Create your shop before adding products' });
    }

    const { name, description, price, category, tags, inStock } = req.body;
    const images = await toImageUrls(req.files);

    const product = await Product.create({
      vendor: vendor._id,
      name,
      description: description || '',
      price: Number(price),
      images,
      category,
      tags: parseTags(tags),
      inStock: inStock === undefined ? true : Boolean(inStock),
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const { vendorId, category, search, minPrice, maxPrice } = req.query;
    const filter = {};

    if (vendorId) filter.vendor = vendorId;
    applyCategoryFilter(filter, category);
    if (search) {
      const pattern = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: pattern, $options: 'i' } },
        { description: { $regex: pattern, $options: 'i' } },
        { tags: { $regex: pattern, $options: 'i' } },
      ];
    }

    const min = Number(minPrice);
    const max = Number(maxPrice);
    if (minPrice && Number.isFinite(min)) filter.price = { $gte: min };
    if (maxPrice && Number.isFinite(max)) {
      filter.price = { ...filter.price, $lte: max };
    }

    const pageNum = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);
    const skip = (pageNum - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('vendor', 'shopName city coverImage')
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({ products, total, page: pageNum, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'vendor',
      'shopName city coverImage contactNumber'
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const vendor = await findOwnedVendor(req.user);
    if (!vendor || vendor._id.toString() !== req.product.vendor.toString()) {
      return res.status(403).json({ message: 'Not authorized - only the shop owner can update' });
    }

    const { name, description, price, category, tags, inStock } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = Number(price);
    if (category !== undefined) updates.category = category;
    if (tags !== undefined) updates.tags = parseTags(tags);
    if (inStock !== undefined) updates.inStock = Boolean(inStock);

    if (req.files && req.files.length) {
      updates.images = await toImageUrls(req.files);
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const vendor = await findOwnedVendor(req.user);
    if (!vendor || vendor._id.toString() !== req.product.vendor.toString()) {
      return res.status(403).json({ message: 'Not authorized - only the shop owner can delete' });
    }

    await req.product.deleteOne();
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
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
    next(err);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadImages,
  attachProduct,
};
