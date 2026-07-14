const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  phone: {
    type: String,
    trim: true,
    default: '',
  },
  address: {
    type: String,
    trim: true,
    default: '',
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  isResident: {
    type: Boolean,
    default: false,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  profilePhoto: {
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
  }
}, {
  // Disable automatic id field
  id: false,
  // Don't add __v version key
  versionKey: false
});

// Explicitly disable id field and version key
userSchema.set('id', false);
userSchema.set('versionKey', false);

// Transform to remove id from JSON output
userSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.id;
    delete ret.__v;
    return ret;
  }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    console.log('🔑 Password not modified, skipping hash');
    return next();
  }
  
  try {
    console.log('🔑 Hashing password...');
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    console.log('✅ Password hashed successfully');
    next();
  } catch (error) {
    console.error('❌ Error hashing password:', error);
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    console.log('🔑 Comparing passwords...');
    console.log('📝 Candidate password:', candidatePassword);
    console.log('📝 Stored hash:', this.password);
    
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    console.log('✅ Password match result:', isMatch);
    return isMatch;
  } catch (error) {
    console.error('❌ Error comparing passwords:', error);
    return false;
  }
};

// Only create index on email, not on phone
userSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);