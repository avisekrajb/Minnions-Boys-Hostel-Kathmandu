const Student = require('../models/Student');
const PastStudent = require('../models/PastStudent');
const User = require('../models/User');
const Application = require('../models/Application');
const { sendAccountCreatedEmail } = require('../utils/emailService');

// @desc    Create student (Admin)
// @route   POST /api/students
// @access  Private/Admin
const createStudent = async (req, res) => {
  try {
    const studentData = req.body;
    
    // Check if student with this email exists
    const existingStudent = await Student.findOne({ email: studentData.email.toLowerCase() });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this email already exists' });
    }

    // Create student
    const student = await Student.create({
      fullName: studentData.fullName,
      email: studentData.email.toLowerCase(),
      phone: studentData.phone,
      address: studentData.address,
      age: Number(studentData.age) || 0,
      gender: studentData.gender || 'Male',
      parentContact: studentData.parentContact || '',
      roomType: studentData.roomType || 'single',
      photo: studentData.photo || null,
      citFront: studentData.citFront || null,
      citBack: studentData.citBack || null,
      admissionFee: Number(studentData.admissionFee) || 0,
      monthlyFee: Number(studentData.monthlyFee) || 0,
      paidAmount: 0,
      joinedDate: new Date(),
      stage: 'visit',
    });

    // Create user account for student
    try {
      const user = await User.create({
        fullName: studentData.fullName,
        email: studentData.email.toLowerCase(),
        password: process.env.DEFAULT_PASSWORD || '123456',
        phone: studentData.phone,
        address: studentData.address,
        isResident: true,
        studentId: student._id,
      });
      
      // Send account creation email
      try {
        await sendAccountCreatedEmail(studentData.email, studentData.fullName, process.env.DEFAULT_PASSWORD || '123456');
      } catch (emailError) {
        console.error('Email send error:', emailError);
      }
      
      res.status(201).json({
        student,
        user: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          isResident: user.isResident,
        },
      });
    } catch (userError) {
      // If user creation fails, delete the student
      await Student.findByIdAndDelete(student._id);
      console.error('User creation error:', userError);
      res.status(500).json({ message: 'Failed to create user account', error: userError.message });
    }
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all students (Admin)
// @route   GET /api/students
// @access  Private/Admin
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if user is authorized to view this student
    if (!req.user.isAdmin && req.user.studentId?.toString() !== student._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this profile' });
    }

    res.json(student);
  } catch (error) {
    console.error('Get student by id error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get student by email (for logged-in user)
// @route   GET /api/students/me
// @access  Private
const getMyStudent = async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.user.email.toLowerCase() });
    if (!student) {
      return res.status(404).json({ message: 'No student profile found' });
    }
    res.json(student);
  } catch (error) {
    console.error('Get my student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update student (Admin)
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const updates = req.body;
    
    // Update fields
    const allowedFields = ['fullName', 'address', 'email', 'phone', 'age', 'gender', 'parentContact', 'roomType', 'photo', 'citFront', 'citBack', 'admissionFee', 'monthlyFee', 'paidAmount', 'stage'];
    
    for (const field of allowedFields) {
      if (updates[field] !== undefined && updates[field] !== null) {
        if (field === 'age' || field === 'admissionFee' || field === 'monthlyFee' || field === 'paidAmount') {
          student[field] = Number(updates[field]) || 0;
        } else if (field === 'email') {
          student[field] = updates[field].toLowerCase();
        } else {
          student[field] = updates[field];
        }
      }
    }
    
    student.updatedAt = Date.now();

    // If stage is confirmed and not already confirmed, set confirmedDate
    if (updates.stage === 'confirmed' && !student.confirmedDate) {
      student.confirmedDate = new Date();
    }

    await student.save();
    res.json(student);
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update student fees (Admin)
// @route   PUT /api/students/:id/fees
// @access  Private/Admin
const updateFees = async (req, res) => {
  try {
    const { admissionFee, monthlyFee } = req.body;
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (admissionFee !== undefined && admissionFee !== null) {
      student.admissionFee = Number(admissionFee) || 0;
    }
    if (monthlyFee !== undefined && monthlyFee !== null) {
      student.monthlyFee = Number(monthlyFee) || 0;
    }
    student.updatedAt = Date.now();

    await student.save();
    res.json(student);
  } catch (error) {
    console.error('Update fees error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update paid amount (Admin)
// @route   PUT /api/students/:id/paid
// @access  Private/Admin
const updatePaidAmount = async (req, res) => {
  try {
    const { paidAmount } = req.body;
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.paidAmount = Number(paidAmount) || 0;
    student.updatedAt = Date.now();

    await student.save();
    res.json(student);
  } catch (error) {
    console.error('Update paid amount error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update student stage (Admin)
// @route   PUT /api/students/:id/stage
// @access  Private/Admin
const updateStage = async (req, res) => {
  try {
    const { stage } = req.body;
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if required fields are filled for confirmation
    const requiredFields = ['fullName', 'address', 'email', 'phone', 'age', 'gender', 'parentContact', 'roomType', 'photo', 'citFront', 'citBack'];
    if (stage === 'confirmed') {
      const missingFields = requiredFields.filter(field => !student[field] || String(student[field]).trim() === '');
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          message: 'Missing required fields for confirmation',
          missingFields 
        });
      }
      if (student.admissionFee <= 0 || student.monthlyFee <= 0) {
        return res.status(400).json({ 
          message: 'Both admission fee and monthly fee must be set before confirming' 
        });
      }
      student.confirmedDate = new Date();
    }

    student.stage = stage;
    student.updatedAt = Date.now();

    await student.save();
    res.json(student);
  } catch (error) {
    console.error('Update stage error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Archive student (move to past students)
// @route   DELETE /api/students/:id/archive
// @access  Private/Admin
const archiveStudent = async (req, res) => {
  try {
    const studentId = req.params.id;
    console.log('📝 Archiving student:', studentId);

    // Find the student
    const student = await Student.findById(studentId);
    if (!student) {
      console.log('❌ Student not found:', studentId);
      return res.status(404).json({ message: 'Student not found' });
    }

    console.log('👤 Student found:', student.fullName, student.email);

    // Create past student record
    const pastStudentData = student.toObject();
    delete pastStudentData._id;
    delete pastStudentData.__v;
    delete pastStudentData.createdAt;
    delete pastStudentData.updatedAt;
    
    pastStudentData.originalStudentId = student._id;
    pastStudentData.archivedOn = new Date();

    console.log('📦 Creating past student record...');
    
    // Check if already in past students
    const existingPast = await PastStudent.findOne({ originalStudentId: student._id });
    if (existingPast) {
      console.log('⚠️ Student already archived');
      return res.status(400).json({ message: 'Student already archived' });
    }

    const pastStudent = await PastStudent.create(pastStudentData);
    console.log('✅ Past student created:', pastStudent._id);

    // Delete the original student
    await Student.findByIdAndDelete(studentId);
    console.log('✅ Original student deleted');

    res.json({ 
      message: 'Student archived successfully',
      pastStudent 
    });

  } catch (error) {
    console.error('❌ Archive student error:', error);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      message: 'Server error archiving student', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Restore student from past
// @route   POST /api/students/restore/:id
// @access  Private/Admin
const restoreStudent = async (req, res) => {
  try {
    const pastStudentId = req.params.id;
    console.log('📝 Restoring student:', pastStudentId);

    const pastStudent = await PastStudent.findById(pastStudentId);
    if (!pastStudent) {
      console.log('❌ Past student not found:', pastStudentId);
      return res.status(404).json({ message: 'Past student not found' });
    }

    console.log('👤 Past student found:', pastStudent.fullName);

    // Check if student with this email already exists
    const existingStudent = await Student.findOne({ email: pastStudent.email });
    if (existingStudent) {
      console.log('⚠️ Student with email already exists:', pastStudent.email);
      return res.status(400).json({ message: 'Student with this email already exists' });
    }

    const studentData = pastStudent.toObject();
    delete studentData._id;
    delete studentData.__v;
    delete studentData.archivedOn;
    delete studentData.originalStudentId;
    delete studentData.createdAt;

    console.log('📦 Creating new student...');
    const student = await Student.create(studentData);
    console.log('✅ Student restored:', student._id);

    // Delete from past students
    await PastStudent.findByIdAndDelete(pastStudentId);
    console.log('✅ Past student record deleted');

    res.json(student);
  } catch (error) {
    console.error('❌ Restore student error:', error);
    res.status(500).json({ 
      message: 'Server error restoring student', 
      error: error.message 
    });
  }
};

// @desc    Get all past students (Admin)
// @route   GET /api/students/past/all
// @access  Private/Admin
const getPastStudents = async (req, res) => {
  try {
    const pastStudents = await PastStudent.find().sort({ archivedOn: -1 });
    res.json(pastStudents);
  } catch (error) {
    console.error('Get past students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  getMyStudent,
  updateStudent,
  updateFees,
  updatePaidAmount,
  updateStage,
  archiveStudent,
  restoreStudent,
  getPastStudents,
};