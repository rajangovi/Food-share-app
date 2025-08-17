// Test dynamic sequence creation for any collection type
import mongoose from 'mongoose';
import SequenceService from './services/sequenceService.js';
import dotenv from 'dotenv';

dotenv.config();

async function testDynamicSequences() {
  console.log('🧪 Testing Dynamic Sequence Creation\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database\n');

    // Test existing collection types
    console.log('🎯 Testing existing collection types:\n');
    const existingCollections = ['users', 'providers', 'foodtransactions'];
    
    for (const collectionType of existingCollections) {
      try {
        const sequenceId = await SequenceService.generateSequenceId(collectionType);
        console.log(`✅ ${collectionType.padEnd(20)} → ${sequenceId}`);
      } catch (error) {
        console.log(`❌ ${collectionType.padEnd(20)} → Error: ${error.message}`);
      }
    }

    // Test new/custom collection types (should auto-create)
    console.log('\n🆕 Testing new collection types (auto-create):\n');
    const newCollections = [
      'notifications',
      'reviews', 
      'categories',
      'locations',
      'customtype',
      'anythingworks'
    ];
    
    for (const collectionType of newCollections) {
      try {
        const sequenceId = await SequenceService.generateSequenceId(collectionType);
        console.log(`✅ ${collectionType.padEnd(20)} → ${sequenceId} (auto-created)`);
      } catch (error) {
        console.log(`❌ ${collectionType.padEnd(20)} → Error: ${error.message}`);
      }
    }

    // Test multiple IDs for same new collection
    console.log('\n🔄 Testing multiple IDs for same new collection:\n');
    const testCollection = 'testcollection';
    
    for (let i = 1; i <= 3; i++) {
      try {
        const sequenceId = await SequenceService.generateSequenceId(testCollection);
        console.log(`✅ ${testCollection} #${i.toString().padStart(2, '0')} → ${sequenceId}`);
      } catch (error) {
        console.log(`❌ ${testCollection} #${i.toString().padStart(2, '0')} → Error: ${error.message}`);
      }
    }

    // Test invalid inputs
    console.log('\n🚫 Testing invalid inputs:\n');
    const invalidInputs = [
      { input: '', description: 'empty string' },
      { input: null, description: 'null' },
      { input: undefined, description: 'undefined' },
      { input: 123, description: 'number' }
    ];

    for (const test of invalidInputs) {
      try {
        await SequenceService.generateSequenceId(test.input);
        console.log(`❌ ${test.description.padEnd(15)} → Should have failed but didn't`);
      } catch (error) {
        console.log(`✅ ${test.description.padEnd(15)} → Correctly rejected: ${error.message}`);
      }
    }

    // Show all sequences created
    console.log('\n📊 All sequences in database:');
    const allSequences = await SequenceService.getAllSequences();
    allSequences.forEach(seq => {
      console.log(`   ${seq.collectionName.padEnd(20)} → ${seq.prefix} (current: ${seq.currentValue})`);
    });

    console.log('\n📋 USAGE EXAMPLES:\n');
    console.log('// Generate ID for any collection type:');
    console.log('const userId = await SequenceService.generateSequenceId("users");');
    console.log('const notificationId = await SequenceService.generateSequenceId("notifications");');
    console.log('const reviewId = await SequenceService.generateSequenceId("reviews");');
    console.log('const customId = await SequenceService.generateSequenceId("mycustomcollection");');
    console.log('');
    console.log('// If collection doesn\'t exist, it will be auto-created with appropriate prefix');

    console.log('\n🎉 Dynamic sequence creation test completed successfully!');
    console.log('✨ Any collection type can now be used - sequences are created automatically!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the test
testDynamicSequences();
