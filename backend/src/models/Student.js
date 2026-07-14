const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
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
    required: true,
    trim: true,
  },
  age: {
    type: Number,
    required: true,
    default: 0,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true,
    default: 'Male',
  },
  parentContact: {
    type: String,
    required: true,
    trim: true,
    default: '',
  },
  roomType: {
    type: String,
    enum: ['single', 'double', 'triple', 'four'],
    required: true,
    default: 'single',
  },
  photo: {
    type: String,
    default: null,
  },
  citFront: {
    type: String,
    default: null,
  },
  citBack: {
    type: String,
    default: null,
  },
  admissionFee: {
    type: Number,
    default: 0,
  },
  monthlyFee: {
    type: Number,
    default: 0,
  },
  paidAmount: {
    type: Number,
    default: 0,
  },
  joinedDate: {
    type: Date,
    default: Date.now,
  },
  confirmedDate: {
    type: Date,
    default: null,
  },
  stage: {
    type: String,
    enum: ['visit', 'confirmed'],
    default: 'visit',
  },
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    default: null,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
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
studentSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.id;
    delete ret.__v;
    return ret;
  }
});

// Index on email for faster lookups
studentSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('Student', studentSchema);