import { connectDB } from '../src/config/database.js';

async function testDatabase() {
  try {
    console.log('🧪 Testing database connection...');
    await connectDB();
    
    // Test if we can perform a simple operation
    const mongoose = await import('mongoose');
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📁 Collections in database:', collections.map(c => c.name));
    
    console.log('✅ Database test passed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    process.exit(1);
  }
}

testDatabase();

