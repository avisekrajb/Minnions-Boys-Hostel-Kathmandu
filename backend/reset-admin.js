// reset-admin.js
// Run: node reset-admin.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('./src/models/User');

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const adminEmail = process.env.ADMIN_EMAIL || 'a@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || '123456';

    console.log(`📧 Admin Email: ${adminEmail}`);
    console.log(`🔑 Admin Password: ${adminPassword}`);

    // Find admin user
    let adminUser = await User.findOne({ email: adminEmail.toLowerCase() });

    if (adminUser) {
      console.log('📝 Admin user found, resetting password...');
      
      // Generate new hash
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      
      console.log('🔑 New hash generated:', hashedPassword.substring(0, 30) + '...');
      
      // Update password directly using updateOne to bypass pre-save hooks
      const result = await User.updateOne(
        { email: adminEmail.toLowerCase() },
        { 
          $set: { 
            password: hashedPassword,
            isAdmin: true,
            updatedAt: new Date()
          } 
        }
      );
      
      console.log('✅ Admin password updated successfully');
      console.log(`📊 Update result: ${JSON.stringify(result)}`);
      
      // Verify the password works
      const updatedUser = await User.findOne({ email: adminEmail.toLowerCase() });
      const isMatch = await bcrypt.compare(adminPassword, updatedUser.password);
      console.log(`🔐 Password verification: ${isMatch ? '✅ SUCCESS' : '❌ FAILED'}`);
      
      if (isMatch) {
        console.log('\n🎉 Admin login credentials:');
        console.log(`📧 Email: ${adminEmail}`);
        console.log(`🔑 Password: ${adminPassword}`);
        console.log(`👑 Role: Admin`);
      } else {
        console.log('\n⚠️ Password verification failed. Trying direct save...');
        
        // Try direct save with pre-save hook
        const directUser = await User.findOne({ email: adminEmail.toLowerCase() });
        directUser.password = adminPassword;
        await directUser.save();
        
        const retryMatch = await bcrypt.compare(adminPassword, directUser.password);
        console.log(`🔐 Retry verification: ${retryMatch ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        if (retryMatch) {
          console.log('\n🎉 Admin login credentials:');
          console.log(`📧 Email: ${adminEmail}`);
          console.log(`🔑 Password: ${adminPassword}`);
          console.log(`👑 Role: Admin`);
        }
      }
    } else {
      console.log('📝 Admin user not found, creating...');
      
      // Create admin user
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

    // List all users for debugging
    const allUsers = await User.find({}).select('email fullName isAdmin');
    console.log('\n📋 All users in database:');
    allUsers.forEach(u => {
      console.log(`  - ${u.email} (${u.fullName}) ${u.isAdmin ? '👑 Admin' : '👤 User'}`);
    });

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

resetAdmin();