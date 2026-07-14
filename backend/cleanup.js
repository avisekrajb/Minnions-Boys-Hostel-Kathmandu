const mongoose = require('mongoose');
require('dotenv').config();

const cleanup = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;

    // Get all collections
    const collections = await db.listCollections().toArray();
    console.log('📁 Collections:', collections.map(c => c.name));

    // For each collection, drop the id_1 index if it exists
    for (const collection of collections) {
      const coll = db.collection(collection.name);
      const indexes = await coll.indexes();
      
      for (const index of indexes) {
        if (index.name === 'id_1' || (index.key && index.key.id === 1)) {
          console.log(`🗑️ Dropping index id_1 from ${collection.name}`);
          try {
            await coll.dropIndex('id_1');
            console.log(`✅ Dropped id_1 from ${collection.name}`);
          } catch (err) {
            console.log(`⚠️ Could not drop id_1 from ${collection.name}:`, err.message);
          }
        }
      }
    }

    // Drop the entire users collection if it has the problematic index
    const usersCollection = db.collection('users');
    const usersIndexes = await usersCollection.indexes();
    const hasIdIndex = usersIndexes.some(idx => idx.name === 'id_1' || (idx.key && idx.key.id === 1));

    if (hasIdIndex) {
      console.log('🗑️ Dropping entire users collection to remove id_1 index...');
      await usersCollection.drop();
      console.log('✅ Dropped users collection');
    }

    console.log('✅ Cleanup completed successfully');
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
  }
};

cleanup();