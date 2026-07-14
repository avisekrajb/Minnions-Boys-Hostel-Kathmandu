const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateReplyStatus,
  updateApplication,
  splitApplication,
  deleteApplication,
} = require('../controllers/applicationController');

// User routes
router.post('/', protect, createApplication);
router.get('/my', protect, getMyApplications);

// Admin routes
router.get('/', protect, adminOnly, getAllApplications);
router.put('/:id/reply', protect, adminOnly, updateReplyStatus);
router.put('/:id', protect, adminOnly, updateApplication);
router.post('/:id/split', protect, adminOnly, splitApplication);
router.delete('/:id', protect, adminOnly, deleteApplication);

module.exports = router;