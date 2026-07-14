const Application = require('../models/Application');
const Student = require('../models/Student');
const User = require('../models/User');
const { sendApplicationReceivedEmail, sendBookingStatusEmail } = require('../utils/emailService');

// @desc    Create application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res) => {
  try {
    const { name, phone, address, members, roomType } = req.body;
    const userId = req.user._id;
    const email = req.user.email;

    const application = await Application.create({
      name,
      email,
      phone,
      address: address || '',
      members: Number(members) || 1,
      roomType: roomType || 'single',
      userId,
      appliedOn: new Date(),
    });

    // Send application received email
    try {
      await sendApplicationReceivedEmail(email, name, application._id);
    } catch (emailError) {
      console.error('Email send error:', emailError);
    }

    res.status(201).json(application);
  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user's applications
// @route   GET /api/applications/my
// @access  Private
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all applications (Admin)
// @route   GET /api/applications
// @access  Private/Admin
const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('userId', 'fullName email')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update application reply status (Admin)
// @route   PUT /api/applications/:id/reply
// @access  Private/Admin
const updateReplyStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.replyStatus = status;
    application.updatedAt = Date.now();
    await application.save();

    // Send email notification
    const statusMessages = {
      not_available: 'Sorry, rooms are not available right now.',
      available_soon: 'Rooms are available, please come soon.',
      confirmed: 'Confirmed your room! Welcome to Minion Boys Hostel.',
    };

    try {
      const user = await User.findById(application.userId);
      if (user && status !== 'pending') {
        await sendBookingStatusEmail(
          user.email,
          user.fullName || application.name,
          status,
          statusMessages[status] || 'Your booking status has been updated.'
        );
      }
    } catch (emailError) {
      console.error('Email send error:', emailError);
    }

    res.json(application);
  } catch (error) {
    console.error('Update reply status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update application (Admin)
// @route   PUT /api/applications/:id
// @access  Private/Admin
const updateApplication = async (req, res) => {
  try {
    const { name, phone, address, members, roomType } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (name) application.name = name;
    if (phone) application.phone = phone;
    if (address) application.address = address;
    if (members) application.members = Number(members);
    if (roomType) application.roomType = roomType;
    application.updatedAt = Date.now();

    await application.save();
    res.json(application);
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Split application into student profiles (Admin)
// @route   POST /api/applications/:id/split
// @access  Private/Admin
const splitApplication = async (req, res) => {
  try {
    const applicationId = req.params.id;
    console.log('📝 Splitting application:', applicationId);

    // Find the application
    const application = await Application.findById(applicationId);
    if (!application) {
      console.log('❌ Application not found:', applicationId);
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if already split
    if (application.split) {
      console.log('⚠️ Application already split:', applicationId);
      return res.status(400).json({ message: 'Application already split' });
    }

    const members = Math.max(Number(application.members) || 1, 1);
    console.log(`👥 Splitting into ${members} members`);

    const students = [];
    const errors = [];

    for (let i = 0; i < members; i++) {
      try {
        // Generate unique email for each member
        let email = application.email;
        if (i > 0) {
          const [local, domain] = application.email.split('@');
          email = `${local}+member${i + 1}@${domain}`;
        }

        const studentData = {
          fullName: members > 1 ? `${application.name} — Member ${i + 1}` : application.name,
          email: email,
          phone: i === 0 ? application.phone : '',
          address: application.address || '',
          age: 0,
          gender: 'Male',
          parentContact: '',
          roomType: application.roomType || 'single',
          photo: null,
          citFront: null,
          citBack: null,
          admissionFee: 0,
          monthlyFee: 0,
          paidAmount: 0,
          joinedDate: new Date(),
          stage: 'visit',
          applicationId: application._id,
        };

        console.log(`📝 Creating student ${i + 1}:`, studentData.fullName);
        
        const student = await Student.create(studentData);
        students.push(student);
        console.log(`✅ Student ${i + 1} created:`, student._id);

        // Create user account for the student
        try {
          const user = await User.create({
            fullName: studentData.fullName,
            email: studentData.email,
            password: process.env.DEFAULT_PASSWORD || '123456',
            phone: studentData.phone,
            address: studentData.address,
            isResident: true,
            studentId: student._id,
          });
          console.log(`✅ User created for ${studentData.fullName}:`, user.email);
        } catch (userError) {
          console.error('❌ User creation error:', userError.message);
          errors.push(`Failed to create user for ${studentData.fullName}: ${userError.message}`);
        }

      } catch (studentError) {
        console.error('❌ Student creation error:', studentError.message);
        errors.push(`Failed to create student ${i + 1}: ${studentError.message}`);
      }
    }

    // Mark application as split
    application.split = true;
    application.updatedAt = Date.now();
    await application.save();
    console.log('✅ Application marked as split');

    if (students.length === 0) {
      return res.status(500).json({ 
        message: 'Failed to split application. No students were created.',
        errors 
      });
    }

    res.json({
      message: `Successfully split into ${students.length} profile${students.length > 1 ? 's' : ''}`,
      students,
      application,
      errors: errors.length > 0 ? errors : null,
    });

  } catch (error) {
    console.error('❌ Split application error:', error);
    res.status(500).json({ 
      message: 'Server error splitting application', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Delete application (Admin)
// @route   DELETE /api/applications/:id
// @access  Private/Admin
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if application has been split - if so, also delete associated students
    if (application.split) {
      await Student.deleteMany({ applicationId: application._id });
    }

    await application.deleteOne();
    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateReplyStatus,
  updateApplication,
  splitApplication,
  deleteApplication,
};