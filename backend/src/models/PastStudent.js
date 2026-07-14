const mongoose = require('mongoose');

const pastStudentSchema = new mongoose.Schema({
  fullName: {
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
  archivedOn: {
    type: Date,
    default: Date.now,
  },
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    default: null,
  },
  originalStudentId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  id: false,
  versionKey: false,
});

// Transform to remove id from JSON output
pastStudentSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('PastStudent', pastStudentSchema);