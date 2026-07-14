const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'About Minion Boys Hostel',
  },
  description: {
    type: String,
    default: '',
  },
  // About Us Photos (max 2)
  aboutPhotos: {
    type: [String],
    default: [],
    validate: {
      validator: function(v) {
        return v.length <= 2;
      },
      message: 'Maximum 2 photos allowed for About Us'
    }
  },
  aboutPhotoPublicIds: {
    type: [String],
    default: [],
  },
  // Rules & Regulations Photo (max 1)
  rulesPhoto: {
    type: String,
    default: '',
  },
  rulesPhotoPublicId: {
    type: String,
    default: '',
  },
  // Rules & Regulations Text
  rulesText: {
    type: String,
    default: '',
  },
  // Additional Info
  mission: {
    type: String,
    default: '',
  },
  vision: {
    type: String,
    default: '',
  },
  facilities: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  id: false,
  versionKey: false,
});

// Ensure only one document exists
aboutSchema.statics.getOrCreate = async function() {
  let about = await this.findOne();
  if (!about) {
    about = await this.create({
      title: 'About Minion Boys Hostel',
      description: 'Minion Boys Hostel started with one idea: a hostel stay shouldn\'t feel like a compromise.',
      facilities: ['Personal bed & locker', 'Hot & cold water', 'Wi-Fi', '24/7 Electricity'],
    });
  }
  return about;
};

aboutSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('About', aboutSchema);