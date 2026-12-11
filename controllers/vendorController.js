const Vendor = require('../models/Vendor');
const { applyCategoryFilter } = require('../utils/filters');
const { toImageUrls, upload } = require('../utils/upload');

const SORT_OPTIONS = {
  totalSales: '-totalSales',
  newest: '-createdAt',
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createVendor = async (req, res, next) => {
  try {
    if (req.user.role !== 'vendor' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only vendors and admins can create shops' });
    }

    const existing = await Vendor.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(409).json({
        message: 'You already have a shop. Each account can only own one shop.',
      });
    }

    const { shopName, description, category, city, contactNumber } = req.body;
    const { fullAddress, cnic, businessType, whatsappNumber } = req.body;

    const proofUrls = req.file ? await toImageUrls([req.file]) : [];

    const vendor = await Vendor.create({
      owner: req.user._id,
      shopName,
      description: description || '',
      category,
      city,
      fullAddress: fullAddress || '',
      contactNumber: contactNumber || '',
      whatsappNumber: whatsappNumber || '',
      cnic: cnic || '',
      businessType: businessType || 'individual_home',
      verificationProofUrl: proofUrls[0] || '',
      verificationStatus: 'pending',
    });

    res.status(201).json(vendor);
  } catch (err) {
    next(err);
  }
};

const getVendors = async (req, res, next) => {
  try {
    const { category, city, search } = req.query;
    const filter = {};
    applyCategoryFilter(filter, category);
    if (city) filter.city = { $regex: `^${escapeRegex(city.trim())}`, $options: 'i' };
    if (search) {
      const pattern = escapeRegex(search.trim());
      filter.$or = [
        { shopName: { $regex: pattern, $options: 'i' } },
        { description: { $regex: pattern, $options: 'i' } },
      ];
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);
    const skip = (page - 1) * limit;

    const query = Vendor.find(filter).skip(skip).limit(limit);
    const sort = SORT_OPTIONS[req.query.sort];
    if (sort) query.sort(sort);

    const [vendors, total] = await Promise.all([
      query,
      Vendor.countDocuments(filter),
    ]);

    res.json({ vendors, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

const getVendorById = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('owner', 'name');
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    next(err);
  }
};

const updateVendor = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.vendor.owner.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this shop' });
    }

    const allowed = [
      'shopName',
      'description',
      'category',
      'city',
      'fullAddress',
      'contactNumber',
      'whatsappNumber',
      'cnic',
      'businessType',
    ];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) req.vendor[field] = req.body[field];
    });

    // A new proof document sends the shop back for review.
    if (req.file) {
      const [url] = await toImageUrls([req.file]);
      req.vendor.verificationProofUrl = url;
      req.vendor.verificationStatus = 'pending';
    }

    await req.vendor.save();
    res.json(req.vendor);
  } catch (err) {
    next(err);
  }
};

const uploadVendorCover = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.vendor.owner.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this shop' });
    }
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });

    const [url] = await toImageUrls([req.file]);
    req.vendor.coverImage = url;
    await req.vendor.save();
    res.json(req.vendor);
  } catch (err) {
    next(err);
  }
};

const getMyVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'No shop yet' });
    res.json(vendor);
  } catch (err) {
    next(err);
  }
};

const attachVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    req.vendor = vendor;
    next();
  } catch (err) {
    next(err);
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
  verificationProofUpload: upload.single('verificationProof'),
};
