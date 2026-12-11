const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const TAGS = ['food', 'clothing', 'embroidery', 'clay', 'freelance', 'crafts'];

const viewEntrySchema = new mongoose.Schema(
  {
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    category: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // Buyers choose a username at signup; older and vendor accounts may not have one.
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['buyer', 'vendor', 'admin'], default: 'buyer' },
    phone: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    deliveryAddress: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    onboardingTags: {
      type: [{ type: String, enum: TAGS }],
      default: [],
    },
    // Last 50 vendor views, used by the recommendation engine (layer 2).
    viewHistory: {
      type: [viewEntrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
