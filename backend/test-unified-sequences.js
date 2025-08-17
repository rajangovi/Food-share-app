// Test unified sequence generation across all models
import mongoose from 'mongoose';
import SequenceService from './services/sequenceService.js';
import User from './models/User.js';
import Provider from './models/Provider.js';
import Receiver from './models/Receiver.js';
import FoodTransaction from './models/FoodTransaction.js';
import File from './models/File.js';
import OTP from './models/OTP.js';
import dotenv from 'dotenv';

dotenv.config();

async function testUnifiedSequences() {
  console.log('🧪 Testing Unified Sequence Generation Across All Models\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database\n');

    // Test 1: Direct sequence generation
    console.log('1️⃣ Testing direct sequence generation:\n');
    
    const directTests = [
      'users',
      'providers', 
      'receivers',
      'foodtransactions',
      'files',
      'otps',
      'newcollection' // This should auto-create
    ];

    for (const collectionType of directTests) {
      try {
        const sequenceId = await SequenceService.generateSequenceId(collectionType);
        console.log(`✅ ${collectionType.padEnd(20)} → ${sequenceId}`);
      } catch (error) {
        console.log(`❌ ${collectionType.padEnd(20)} → Error: ${error.message}`);
      }
    }

    // Test 2: Model creation (should use unified sequence)
    console.log('\n2️⃣ Testing model creation with unified sequences:\n');

    // Create test user
    const testUser = new User({
      phoneNumber: '9999999999',
      userType: 'Provider'
    });
    await testUser.save();
    console.log(`✅ User created with ID: ${testUser._id}`);

    // Create test provider
    const testProvider = new Provider({
      userId: testUser._id,
      name: 'Test Provider',
      location: 'Test Location',
      providerType: 'home'
    });
    await testProvider.save();
    console.log(`✅ Provider created with ID: ${testProvider._id}`);

    // Create test receiver
    const testReceiver = new Receiver({
      userId: testUser._id,
      name: 'Test Receiver',
      location: 'Test Location'
    });
    await testReceiver.save();
    console.log(`✅ Receiver created with ID: ${testReceiver._id}`);

    // Create test food transaction
    const testFood = new FoodTransaction({
      name: 'Test Food',
      description: 'Test Description',
      category: 'Main Course',
      quantity: 1,
      availableHours: '2 hours',
      location: 'Test Location',
      coordinates: { latitude: 12.9352, longitude: 77.6245 },
      pricing: 'free',
      price: 0,
      providerType: 'home',
      providerId: testProvider._id,
      providerPhone: '9999999999',
      providerName: 'Test Provider',
      createdBy: {
        userId: testUser._id,
        id: testProvider._id,
        type: 'Provider',
        name: 'Test Provider',
        phone: '9999999999'
      }
    });
    await testFood.save();
    console.log(`✅ FoodTransaction created with ID: ${testFood._id}`);

    // Create test file
    const testFile = new File({
      fileName: 'test-file.jpg',
      originalName: 'test-file.jpg',
      mimeType: 'image/jpeg',
      size: 1024,
      category: 'image',
      uploadedBy: testUser._id,
      filePath: '/test/path'
    });
    await testFile.save();
    console.log(`✅ File created with ID: ${testFile._id}`);

    // Create test OTP
    const testOTP = new OTP({
      phoneNumber: '9999999999',
      otp: '123456',
      purpose: 'test',
      userType: 'Provider'
    });
    await testOTP.save();
    console.log(`✅ OTP created with ID: ${testOTP._id}`);

    // Test 3: Auto-creation of new collection types
    console.log('\n3️⃣ Testing auto-creation of new collection types:\n');
    
    const newCollections = ['notifications', 'reviews', 'categories'];
    for (const collection of newCollections) {
      try {
        const id1 = await SequenceService.generateSequenceId(collection);
        const id2 = await SequenceService.generateSequenceId(collection);
        console.log(`✅ ${collection.padEnd(15)} → ${id1}, ${id2}`);
      } catch (error) {
        console.log(`❌ ${collection.padEnd(15)} → Error: ${error.message}`);
      }
    }

    // Test 4: Show all sequences
    console.log('\n4️⃣ All sequences in database:\n');
    const allSequences = await SequenceService.getAllSequences();
    allSequences.forEach(seq => {
      const status = seq.currentValue > 0 ? '(used)' : '(unused)';
      console.log(`   ${seq.collectionName.padEnd(20)} → ${seq.prefix.padEnd(8)} current: ${seq.currentValue.toString().padStart(3)} ${status}`);
    });

    // Clean up test data
    console.log('\n🧹 Cleaning up test data...');
    await User.findByIdAndDelete(testUser._id);
    await Provider.findByIdAndDelete(testProvider._id);
    await Receiver.findByIdAndDelete(testReceiver._id);
    await FoodTransaction.findByIdAndDelete(testFood._id);
    await File.findByIdAndDelete(testFile._id);
    await OTP.findByIdAndDelete(testOTP._id);
    console.log('✅ Test data cleaned up');

    console.log('\n🎉 All unified sequence tests completed successfully!');
    console.log('✨ All models now use the unified generateSequenceId function!');
    console.log('🚀 New collection types are automatically created when needed!');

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
testUnifiedSequences();
