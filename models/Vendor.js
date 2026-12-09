const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    shopName: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['food', 'clothing', 'embroidery', 'clay', 'freelance', 'crafts', 'other'],
      required: true,
    },
    city: { type: String, required: true, trim: true },
    contactNumber: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
    totalSales: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vendor', vendorSchema);
