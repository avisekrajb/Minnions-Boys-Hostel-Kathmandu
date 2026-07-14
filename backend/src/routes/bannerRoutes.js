const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getBanners,
  getAdminBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  reorderBanners,
} = require('../controllers/bannerController');

// Public routes
router.get('/', getBanners);

// Admin routes
router.get('/admin', protect, adminOnly, getAdminBanners);
router.post('/', protect, adminOnly, createBanner);
router.put('/:id', protect, adminOnly, updateBanner);
router.delete('/:id', protect, adminOnly, deleteBanner);
router.put('/reorder', protect, adminOnly, reorderBanners);

module.exports = router;