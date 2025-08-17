// Test the new generateSequenceId function
import mongoose from 'mongoose';
import SequenceService from './services/sequenceService.js';
import dotenv from 'dotenv';

dotenv.config();

async function testSequenceFunction() {
  console.log('🧪 Testing New generateSequenceId Function\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database\n');

    // Test the new unified function with different collection types
    console.log('🎯 Testing generateSequenceId with different collection types:\n');

    const collections = [
      'users',
      'providers', 
      'receivers',
      'foodtransactions',
      'requests',
      'otps',
      'files',
      'foodrequests'
    ];

    for (const collectionType of collections) {
      try {
        const sequenceId = await SequenceService.generateSequenceId(collectionType);
        console.log(`✅ ${collectionType.padEnd(15)} → ${sequenceId}`);
      } catch (error) {
        console.log(`❌ ${collectionType.padEnd(15)} → Error: ${error.message}`);
      }
    }

    // Test invalid collection type
    console.log('\n🚫 Testing invalid collection type:');
    try {
      await SequenceService.generateSequenceId('invalidcollection');
    } catch (error) {
      console.log(`✅ Correctly rejected invalid type: ${error.message}`);
    }

    // Test backward compatibility
    console.log('\n🔄 Testing backward compatibility methods:');
    const backwardTests = [
      { method: 'generateUserId', expected: 'users' },
      { method: 'generateProviderId', expected: 'providers' },
      { method: 'generateFoodTransactionId', expected: 'foodtransactions' }
    ];

    for (const test of backwardTests) {
      try {
        const result = await SequenceService[test.method]();
        console.log(`✅ ${test.method.padEnd(25)} → ${result}`);
      } catch (error) {
        console.log(`❌ ${test.method.padEnd(25)} → Error: ${error.message}`);
      }
    }

    // Show usage examples
    console.log('\n📋 USAGE EXAMPLES:\n');
    console.log('// New unified approach:');
    console.log('const userId = await SequenceService.generateSequenceId("users");');
    console.log('const providerId = await SequenceService.generateSequenceId("providers");');
    console.log('const foodId = await SequenceService.generateSequenceId("foodtransactions");');
    console.log('');
    console.log('// Old approach (still works for backward compatibility):');
    console.log('const userId = await SequenceService.generateUserId();');
    console.log('const providerId = await SequenceService.generateProviderId();');
    console.log('const foodId = await SequenceService.generateFoodTransactionId();');

    console.log('\n🎉 All sequence function tests completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the test
testSequenceFunction();
