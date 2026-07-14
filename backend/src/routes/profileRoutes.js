const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getMyProfile,
  updateMyProfile,
  uploadProfilePhoto,
} = require('../controllers/profileController');
const upload = require('../middleware/upload');

router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.post('/me/photo', protect, upload.single('photo'), uploadProfilePhoto);

module.exports = router;