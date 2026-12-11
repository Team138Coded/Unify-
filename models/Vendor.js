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
    fullAddress: { type: String, trim: true, default: '' },
    contactNumber: { type: String, default: '' },
    whatsappNumber: { type: String, trim: true, default: '' },
    cnic: { type: String, trim: true, default: '' },
    businessType: {
      type: String,
      enum: ['individual_home', 'cottage_workshop', 'registered_business'],
      default: 'individual_home',
    },
    verificationProofUrl: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    coverImage: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
    totalSales: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vendor', vendorSchema);
