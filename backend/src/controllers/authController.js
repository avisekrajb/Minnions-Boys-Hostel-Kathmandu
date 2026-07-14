const User = require('../models/User');
const Student = require('../models/Student');
const PastStudent = require('../models/PastStudent');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { sendAccountCreatedEmail, sendPasswordResetEmail } = require('../utils/emailService');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: errors.array() 
      });
    }

    const { fullName, email, password, phone, address } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ 
        message: 'User already exists with this email' 
      });
    }

    // Create user data object
    const userData = {
      fullName,
      email: email.toLowerCase(),
      password,
      phone: phone || '',
      address: address || '',
    };

    // Create user
    const user = new User(userData);
    await user.save();

    // Check if there's a matching student profile
    const existingStudent = await Student.findOne({ email: email.toLowerCase() });
    const existingPastStudent = await PastStudent.findOne({ email: email.toLowerCase() });

    if (existingStudent) {
      user.isResident = true;
      user.studentId = existingStudent._id;
      await user.save();
    } else if (existingPastStudent) {
      // Move back from past student
      const studentData = { ...existingPastStudent.toObject() };
      delete studentData._id;
      delete studentData.__v;
      delete studentData.archivedOn;
      delete studentData.originalStudentId;
      
      const newStudent = new Student(studentData);
      await newStudent.save();
      user.isResident = true;
      user.studentId = newStudent._id;
      await user.save();
      
      await PastStudent.findByIdAndDelete(existingPastStudent._id);
    }

    // Send welcome email (don't block if email fails)
    try {
      await sendAccountCreatedEmail(email, fullName, process.env.DEFAULT_PASSWORD);
    } catch (emailError) {
      console.error('Email send error:', emailError);
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      address: user.address,
      isAdmin: user.isAdmin,
      isResident: user.isResident,
      token,
    });
  } catch (error) {
    console.error('Register error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      if (field === 'phone') {
        return res.status(400).json({ 
          message: 'This phone number is already registered. Please use a different phone number.',
          field: 'phone'
        });
      }
      return res.status(400).json({ 
        message: `Duplicate value for ${field}. Please use a different value.`,
        field: field
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ 
        message: 'Validation error',
        errors: errors
      });
    }
    
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    console.log('🔐 Login attempt for:', email);

    // Check admin first
    if (email === process.env.ADMIN_EMAIL) {
      console.log('👑 Admin login attempt');
      
      let adminUser = await User.findOne({ email: email.toLowerCase() });
      
      if (!adminUser) {
        // Create admin user if doesn't exist
        console.log('📝 Creating admin user...');
        adminUser = new User({
          fullName: 'Admin',
          email: email.toLowerCase(),
          password: process.env.ADMIN_PASSWORD,
          isAdmin: true,
        });
        await adminUser.save();
        console.log('✅ Admin user created');
      }

      // Compare password
      const isMatch = await adminUser.comparePassword(password);
      console.log('🔑 Password match:', isMatch);
      
      if (!isMatch) {
        console.log('❌ Invalid admin password');
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = generateToken(adminUser._id);
      console.log('✅ Admin login successful');
      
      return res.json({
        _id: adminUser._id,
        fullName: adminUser.fullName,
        email: adminUser.email,
        phone: adminUser.phone,
        address: adminUser.address,
        isAdmin: true,
        isResident: adminUser.isResident,
        token,
      });
    }

    // Check regular user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    console.log('🔑 Password match:', isMatch);
    
    if (!isMatch) {
      console.log('❌ Invalid password');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);
    console.log('✅ User login successful');

    res.json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      address: user.address,
      isAdmin: user.isAdmin,
      isResident: user.isResident,
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { fullName, phone, address } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if phone is being changed and if it already exists for another user
    if (phone && phone !== user.phone) {
      const existingUser = await User.findOne({ 
        phone: phone, 
        _id: { $ne: user._id } 
      });
      if (existingUser) {
        return res.status(400).json({ 
          message: 'This phone number is already registered to another user' 
        });
      }
    }

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    user.updatedAt = Date.now();

    await user.save();

    res.json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      address: user.address,
      isAdmin: user.isAdmin,
      isResident: user.isResident,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'This phone number is already registered. Please use a different phone number.'
      });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Forgot password - send reset email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate reset token
    const resetToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail(email, user.fullName, resetLink);

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = newPassword;
    user.updatedAt = Date.now();
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Invalid or expired token' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
};