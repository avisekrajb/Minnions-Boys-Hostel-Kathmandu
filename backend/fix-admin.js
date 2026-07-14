// fix-admin.js
// Run: node fix-admin.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./src/models/User');

const fixAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const adminEmail = process.env.ADMIN_EMAIL || 'a@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || '123456';

    // Find admin user
    let adminUser = await User.findOne({ email: adminEmail.toLowerCase() });

    if (adminUser) {
      console.log('📝 Admin user found, updating password...');
      
      // Manually hash the password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      
      // Update password directly
      adminUser.password = hashedPassword;
      await adminUser.save();
      
      console.log('✅ Admin password updated successfully');
      console.log(`📧 Email: ${adminEmail}`);
      console.log(`🔑 Password: ${adminPassword}`);
    } else {
      console.log('📝 Admin user not found, creating...');
      
      // Create admin user with hashed password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      
      adminUser = new User({
        fullName: 'Admin',
        email: adminEmail.toLowerCase(),
        password: hashedPassword,
        isAdmin: true,
      });
      
      await adminUser.save();
      console.log('✅ Admin user created successfully');
      console.log(`📧 Email: ${adminEmail}`);
      console.log(`🔑 Password: ${adminPassword}`);
    }

    // Verify the password works
    console.log('\n🔐 Testing password verification...');
    const isMatch = await bcrypt.compare(adminPassword, adminUser.password);
    console.log(`✅ Password verification: ${isMatch ? 'SUCCESS' : 'FAILED'}`);

    if (!isMatch) {
      console.log('⚠️ Password verification failed! Let me try again...');
      
      // Force update with direct hash
      const salt = await bcrypt.genSalt(10);
      const newHash = await bcrypt.hash(adminPassword, salt);
      adminUser.password = newHash;
      await adminUser.save();
      
      const retryMatch = await bcrypt.compare(adminPassword, adminUser.password);
      console.log(`✅ Retry verification: ${retryMatch ? 'SUCCESS' : 'FAILED'}`);
    }

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
  }
};

fixAdmin();