const About = require('../models/About');
const cloudinary = require('../config/cloudinary');

// @desc    Get About Us
// @route   GET /api/about
// @access  Public
const getAbout = async (req, res) => {
  try {
    const about = await About.getOrCreate();
    res.json(about);
  } catch (error) {
    console.error('Get about error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update About Us (Admin)
// @route   PUT /api/about
// @access  Private/Admin
const updateAbout = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      mission, 
      vision, 
      facilities, 
      rulesText,
      aboutPhotosData,
      rulesPhotoData,
    } = req.body;

    let about = await About.getOrCreate();

    // Update text fields
    if (title !== undefined) about.title = title;
    if (description !== undefined) about.description = description;
    if (mission !== undefined) about.mission = mission;
    if (vision !== undefined) about.vision = vision;
    if (facilities !== undefined) about.facilities = facilities;
    if (rulesText !== undefined) about.rulesText = rulesText;

    // Handle About Us Photos (max 2)
    if (aboutPhotosData) {
      // Delete old photos from Cloudinary
      for (const publicId of about.aboutPhotoPublicIds) {
        if (publicId) {
          try {
            await cloudinary.uploader.destroy(publicId);
          } catch (err) {
            console.error('Error deleting photo:', err);
          }
        }
      }

      const newPhotos = [];
      const newPublicIds = [];

      for (const photoData of aboutPhotosData) {
        if (photoData.startsWith('data:image')) {
          // Upload new image
          const result = await cloudinary.uploader.upload(photoData, {
            folder: 'minions-hostel/about',
            transformation: [
              { width: 800, height: 600, crop: 'fill', gravity: 'center' },
              { quality: 'auto:best' }
            ],
            format: 'webp',
          });
          newPhotos.push(result.secure_url);
          newPublicIds.push(result.public_id);
        } else {
          // Keep existing image URL
          newPhotos.push(photoData);
          // Find the public ID from existing data
          const index = about.aboutPhotos.indexOf(photoData);
          if (index !== -1 && about.aboutPhotoPublicIds[index]) {
            newPublicIds.push(about.aboutPhotoPublicIds[index]);
          } else {
            newPublicIds.push('');
          }
        }
      }

      about.aboutPhotos = newPhotos.slice(0, 2);
      about.aboutPhotoPublicIds = newPublicIds.slice(0, 2);
    }

    // Handle Rules & Regulations Photo
    if (rulesPhotoData !== undefined) {
      // Delete old rules photo from Cloudinary
      if (about.rulesPhotoPublicId) {
        try {
          await cloudinary.uploader.destroy(about.rulesPhotoPublicId);
        } catch (err) {
          console.error('Error deleting rules photo:', err);
        }
      }

      if (rulesPhotoData && rulesPhotoData.startsWith('data:image')) {
        const result = await cloudinary.uploader.upload(rulesPhotoData, {
          folder: 'minions-hostel/rules',
          transformation: [
            { width: 600, height: 800, crop: 'fill', gravity: 'center' },
            { quality: 'auto:best' }
          ],
          format: 'webp',
        });
        about.rulesPhoto = result.secure_url;
        about.rulesPhotoPublicId = result.public_id;
      } else if (rulesPhotoData === '') {
        about.rulesPhoto = '';
        about.rulesPhotoPublicId = '';
      }
    }

    about.updatedAt = Date.now();
    await about.save();

    res.json(about);
  } catch (error) {
    console.error('Update about error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete About Us Photo
// @route   DELETE /api/about/photos/:index
// @access  Private/Admin
const deleteAboutPhoto = async (req, res) => {
  try {
    const { index } = req.params;
    const about = await About.getOrCreate();

    if (index >= about.aboutPhotos.length) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    // Delete from Cloudinary
    if (about.aboutPhotoPublicIds[index]) {
      try {
        await cloudinary.uploader.destroy(about.aboutPhotoPublicIds[index]);
      } catch (err) {
        console.error('Error deleting photo:', err);
      }
    }

    about.aboutPhotos.splice(index, 1);
    about.aboutPhotoPublicIds.splice(index, 1);
    about.updatedAt = Date.now();
    await about.save();

    res.json({ message: 'Photo deleted successfully', about });
  } catch (error) {
    console.error('Delete about photo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete Rules Photo
// @route   DELETE /api/about/rules-photo
// @access  Private/Admin
const deleteRulesPhoto = async (req, res) => {
  try {
    const about = await About.getOrCreate();

    if (about.rulesPhotoPublicId) {
      try {
        await cloudinary.uploader.destroy(about.rulesPhotoPublicId);
      } catch (err) {
        console.error('Error deleting rules photo:', err);
      }
    }

    about.rulesPhoto = '';
    about.rulesPhotoPublicId = '';
    about.updatedAt = Date.now();
    await about.save();

    res.json({ message: 'Rules photo deleted successfully', about });
  } catch (error) {
    console.error('Delete rules photo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAbout,
  updateAbout,
  deleteAboutPhoto,
  deleteRulesPhoto,
};