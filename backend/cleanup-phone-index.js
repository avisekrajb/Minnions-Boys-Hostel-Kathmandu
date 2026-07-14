const mongoose = require('mongoose');
require('dotenv').config();

const cleanupPhoneIndex = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    // List all indexes
    const indexes = await collection.indexes();
    console.log('📋 Current indexes on users collection:');
    indexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    // Drop the phone_1 index if it exists
    try {
      await collection.dropIndex('phone_1');
      console.log('✅ Dropped phone_1 index successfully');
    } catch (error) {
      if (error.code === 27) {
        console.log('ℹ️ phone_1 index does not exist');
      } else {
        console.error('❌ Error dropping phone_1 index:', error);
      }
    }

    // Verify indexes after dropping
    const newIndexes = await collection.indexes();
    console.log('\n📋 Indexes after cleanup:');
    newIndexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`);
    });

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
  }
};

cleanupPhoneIndex();