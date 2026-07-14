const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
    default: '',
  },
  members: {
    type: Number,
    required: true,
    min: 1,
    max: 4,
    default: 1,
  },
  roomType: {
    type: String,
    enum: ['single', 'double', 'triple', 'four'],
    required: true,
    default: 'single',
  },
  replyStatus: {
    type: String,
    enum: ['pending', 'not_available', 'available_soon', 'confirmed'],
    default: 'pending',
  },
  split: {
    type: Boolean,
    default: false,
  },
  appliedOn: {
    type: Date,
    default: Date.now,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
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

// Transform to remove id from JSON output
applicationSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.id;
    delete ret.__v;
    return ret;
  }
});

// Index for faster queries
applicationSchema.index({ userId: 1 });
applicationSchema.index({ email: 1 });

module.exports = mongoose.model('Application', applicationSchema);