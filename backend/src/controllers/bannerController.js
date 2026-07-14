const Banner = require('../models/Banner');
const cloudinary = require('../config/cloudinary');

// @desc    Get all banners
// @route   GET /api/banners
// @access  Public
const getBanners = async (req, res) => {
  try {
    const banners = await Banner.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .limit(3);
    res.json(banners);
  } catch (error) {
    console.error('Get banners error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all banners (Admin)
// @route   GET /api/banners/admin
// @access  Private/Admin
const getAdminBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
    res.json(banners);
  } catch (error) {
    console.error('Get admin banners error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create banner (Admin)
// @route   POST /api/banners
// @access  Private/Admin
const createBanner = async (req, res) => {
  try {
    const { title, subtitle, link, isTextBanner, textColor, bgColor, imageData } = req.body;

    // Check max banners
    const bannerCount = await Banner.countDocuments();
    if (bannerCount >= 3) {
      return res.status(400).json({ message: 'Maximum 3 banners allowed. Delete one first.' });
    }

    let imageUrl = '';
    let imagePublicId = '';

    if (!isTextBanner && imageData) {
      // Upload to Cloudinary with crop and resize
      const result = await cloudinary.uploader.upload(imageData, {
        folder: 'minions-hostel/banners',
        transformation: [
          { width: 1200, height: 400, crop: 'fill', gravity: 'center' },
          { quality: 'auto:best' }
        ],
        format: 'webp',
      });
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
    }

    const banner = await Banner.create({
      title: title || '',
      subtitle: subtitle || '',
      imageUrl,
      imagePublicId,
      order: bannerCount,
      isActive: true,
      isTextBanner: isTextBanner || false,
      textColor: textColor || '#FFFFFF',
      bgColor: bgColor || '#3B82F6',
      link: link || '',
    });

    res.status(201).json(banner);
  } catch (error) {
    console.error('Create banner error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update banner (Admin)
// @route   PUT /api/banners/:id
// @access  Private/Admin
const updateBanner = async (req, res) => {
  try {
    const { title, subtitle, link, isActive, isTextBanner, textColor, bgColor, imageData, order } = req.body;
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({ message: 'Banner not found' });
    }

    // Update fields
    if (title !== undefined) banner.title = title;
    if (subtitle !== undefined) banner.subtitle = subtitle;
    if (link !== undefined) banner.link = link;
    if (isActive !== undefined) banner.isActive = isActive;
    if (isTextBanner !== undefined) banner.isTextBanner = isTextBanner;
    if (textColor !== undefined) banner.textColor = textColor;
    if (bgColor !== undefined) banner.bgColor = bgColor;
    if (order !== undefined) banner.order = order;

    // Handle image update
    if (imageData && !isTextBanner) {
      // Delete old image from Cloudinary
      if (banner.imagePublicId) {
        await cloudinary.uploader.destroy(banner.imagePublicId);
      }
      
      // Upload new image
      const result = await cloudinary.uploader.upload(imageData, {
        folder: 'minions-hostel/banners',
        transformation: [
          { width: 1200, height: 400, crop: 'fill', gravity: 'center' },
          { quality: 'auto:best' }
        ],
        format: 'webp',
      });
      banner.imageUrl = result.secure_url;
      banner.imagePublicId = result.public_id;
    }

    banner.updatedAt = Date.now();
    await banner.save();

    res.json(banner);
  } catch (error) {
    console.error('Update banner error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete banner (Admin)
// @route   DELETE /api/banners/:id
// @access  Private/Admin
const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({ message: 'Banner not found' });
    }

    // Delete image from Cloudinary
    if (banner.imagePublicId) {
      await cloudinary.uploader.destroy(banner.imagePublicId);
    }

    await banner.deleteOne();
    res.json({ message: 'Banner deleted successfully' });
  } catch (error) {
    console.error('Delete banner error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Reorder banners (Admin)
// @route   PUT /api/banners/reorder
// @access  Private/Admin
const reorderBanners = async (req, res) => {
  try {
    const { banners } = req.body; // [{id, order}]

    for (const item of banners) {
      await Banner.findByIdAndUpdate(item.id, { order: item.order });
    }

    const updatedBanners = await Banner.find().sort({ order: 1 });
    res.json(updatedBanners);
  } catch (error) {
    console.error('Reorder banners error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getBanners,
  getAdminBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  reorderBanners,
};