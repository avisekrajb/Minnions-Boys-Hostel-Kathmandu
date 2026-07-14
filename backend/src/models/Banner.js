const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    default: '',
  },
  subtitle: {
    type: String,
    trim: true,
    default: '',
  },
  imageUrl: {
    type: String,
    required: true,
  },
  imagePublicId: {
    type: String,
    required: true,
  },
  order: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isTextBanner: {
    type: Boolean,
    default: false,
  },
  textColor: {
    type: String,
    default: '#FFFFFF',
  },
  bgColor: {
    type: String,
    default: '#3B82F6',
  },
  link: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  id: false,
  versionKey: false,
});

// Ensure max 3 banners
bannerSchema.statics.getMaxBanners = function() {
  return 3;
};

// Transform to remove id from JSON output
bannerSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Banner', bannerSchema);