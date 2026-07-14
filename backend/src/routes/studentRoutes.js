const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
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
} = require('../controllers/studentController');

// User routes
router.get('/me', protect, getMyStudent);
router.get('/:id', protect, getStudentById);

// Admin routes
router.get('/', protect, adminOnly, getAllStudents);
router.post('/', protect, adminOnly, createStudent);
router.put('/:id', protect, adminOnly, updateStudent);
router.put('/:id/fees', protect, adminOnly, updateFees);
router.put('/:id/paid', protect, adminOnly, updatePaidAmount);
router.put('/:id/stage', protect, adminOnly, updateStage);
router.delete('/:id/archive', protect, adminOnly, archiveStudent);
router.post('/restore/:id', protect, adminOnly, restoreStudent);
router.get('/past/all', protect, adminOnly, getPastStudents);

module.exports = router;