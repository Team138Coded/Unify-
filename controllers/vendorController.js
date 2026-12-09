const Vendor = require('../models/Vendor');
const { applyCategoryFilter } = require('../utils/filters');
const { toImageUrls, upload } = require('../utils/upload');

const SORT_OPTIONS = {
  totalSales: '-totalSales',
  newest: '-createdAt',
};

const createVendor = async (req, res) => {
  try {
    if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only vendors and admins can create shops' });
    }
    const { shopName, description, category, city, contactNumber } = req.body;
    const vendor = await Vendor.create({
      owner: req.user._id,
      shopName,
      description,
      category,
      city,
      contactNumber,
    });
    res.status(201).json(vendor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getVendors = async (req, res) => {
  try {
    const { category, city, search } = req.query;
    let filter = {};
    applyCategoryFilter(filter, category);
    if (city) filter.city = { $regex: `^${city.trim()}`, $options: 'i' };
    if (search) {
      filter.$or = [
        { shopName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    const query = Vendor.find(filter).skip(skip).limit(limit);
    const sort = SORT_OPTIONS[req.query.sort];
    if (sort) query.sort(sort);
    const vendors = await query;
    const total = await Vendor.countDocuments(filter);
    res.json({ vendors, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('owner', 'name');
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateVendor = async (req, res) => {
  try {
    if (req.user._id.toString() !== req.vendor.owner.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const { shopName, description, category, city, contactNumber } = req.body;
    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      { shopName, description, category, city, contactNumber },
      { new: true, runValidators: true }
    );
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadVendorCover = async (req, res) => {
  try {
    if (req.user._id.toString() !== req.vendor.owner.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });

    const [url] = await toImageUrls([req.file]);
    req.vendor.coverImage = url;
    await req.vendor.save();
    res.json(req.vendor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'No shop yet' });
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const attachVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    req.vendor = vendor;
    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createVendor,
  getVendors,
  getMyVendor,
  getVendorById,
  updateVendor,
  uploadVendorCover,
  attachVendor,
  coverUpload: upload.single('cover'),
};
