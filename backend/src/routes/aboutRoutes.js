const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getAbout,
  updateAbout,
  deleteAboutPhoto,
  deleteRulesPhoto,
} = require('../controllers/aboutController');

// Public routes
router.get('/', getAbout);

// Admin routes
router.put('/', protect, adminOnly, updateAbout);
router.delete('/photos/:index', protect, adminOnly, deleteAboutPhoto);
router.delete('/rules-photo', protect, adminOnly, deleteRulesPhoto);

module.exports = router;