const User = require('../models/User');
const Student = require('../models/Student');
const { sendProfileUpdatedEmail } = require('../utils/emailService');
const cloudinary = require('../config/cloudinary');

// @desc    Get my profile
// @route   GET /api/profile/me
// @access  Private
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    let student = null;
    
    if (user.studentId) {
      student = await Student.findById(user.studentId);
    }
    
    res.json({
      user,
      student,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update my profile
// @route   PUT /api/profile/me
// @access  Private
const updateMyProfile = async (req, res) => {
  try {
    const { fullName, phone, address } = req.body;
    const user = await User.findById(req.user._id);

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    user.updatedAt = Date.now();

    await user.save();

    // Send email notification
    await sendProfileUpdatedEmail(user.email, user.fullName);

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
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload profile photo
// @route   POST /api/profile/me/photo
// @access  Private
const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    user.profilePhoto = req.file.path;
    user.updatedAt = Date.now();
    await user.save();

    res.json({ 
      message: 'Photo uploaded successfully',
      photoUrl: req.file.path 
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadProfilePhoto,
};