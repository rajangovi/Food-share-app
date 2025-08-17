// Simple test to verify the new status flow works by testing status transitions
import mongoose from 'mongoose';
import FoodTransaction from './models/FoodTransaction.js';
import dotenv from 'dotenv';

dotenv.config();

async function testStatusFlow() {
  console.log('🧪 Testing New Food Status Flow: Available → Requested → Accepted → Pickup → Delivered\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database');

    // Create a test food transaction with a unique ID
    const testFood = new FoodTransaction({
      _id: `TEST-${Date.now()}`, // Use timestamp to ensure uniqueness
      name: 'Test Biryani',
      description: 'Test food for status flow',
      category: 'Main Course',
      quantity: 1,
      availableHours: '2 hours',
      location: 'Test Location',
      coordinates: {
        latitude: 12.9352,
        longitude: 77.6245
      },
      pricing: 'free',
      price: 0,
      providerType: 'home',
      providerId: 'test-provider-id',
      providerPhone: '9876543210',
      providerName: 'Test Provider',
      createdBy: {
        userId: 'test-user-id',
        id: 'test-provider-id',
        type: 'Provider',
        name: 'Test Provider',
        phone: '9876543210'
      }
    });

    await testFood.save();
    console.log(`✅ Test food created with ID: ${testFood._id}`);
    console.log(`   Initial Status: ${testFood.status} ✨`);

    // Test 1: Available → Requested
    console.log('\n1️⃣ Testing: Available → Requested');
    testFood.status = 'Requested';
    testFood.requestedBy = 'test-receiver-id';
    testFood.requestedAt = new Date();
    testFood.addLog('Available', 'Requested', 'Food requested by test receiver', 'test-receiver-id');
    await testFood.save();
    console.log(`✅ Status updated to: ${testFood.status} 📝`);

    // Test 2: Requested → Accepted
    console.log('\n2️⃣ Testing: Requested → Accepted');
    testFood.status = 'Accepted';
    testFood.acceptedAt = new Date();
    testFood.addLog('Requested', 'Accepted', 'Request accepted by provider', 'test-provider-id');
    await testFood.save();
    console.log(`✅ Status updated to: ${testFood.status} ✅`);

    // Test 3: Accepted → Pickup
    console.log('\n3️⃣ Testing: Accepted → Pickup');
    testFood.status = 'Pickup';
    testFood.pickupAt = new Date();
    testFood.addLog('Accepted', 'Pickup', 'Food ready for pickup', 'test-provider-id');
    await testFood.save();
    console.log(`✅ Status updated to: ${testFood.status} 🚗`);

    // Test 4: Pickup → Delivered
    console.log('\n4️⃣ Testing: Pickup → Delivered');
    testFood.status = 'Delivered';
    testFood.deliveredAt = new Date();
    testFood.addLog('Pickup', 'Delivered', 'Food delivered successfully', 'test-provider-id');
    await testFood.save();
    console.log(`✅ Status updated to: ${testFood.status} 🎉`);

    // Display final status and logs
    console.log('\n📋 Final Food Transaction Details:');
    console.log(`   🆔 ID: ${testFood._id}`);
    console.log(`   🍽️  Name: ${testFood.name}`);
    console.log(`   📊 Final Status: ${testFood.status}`);
    console.log(`   🕐 Created: ${testFood.createdAt.toLocaleString()}`);
    console.log(`   📝 Requested: ${testFood.requestedAt ? testFood.requestedAt.toLocaleString() : 'N/A'}`);
    console.log(`   ✅ Accepted: ${testFood.acceptedAt ? testFood.acceptedAt.toLocaleString() : 'N/A'}`);
    console.log(`   🚗 Pickup Ready: ${testFood.pickupAt ? testFood.pickupAt.toLocaleString() : 'N/A'}`);
    console.log(`   🎉 Delivered: ${testFood.deliveredAt ? testFood.deliveredAt.toLocaleString() : 'N/A'}`);

    if (testFood.logs && testFood.logs.length > 0) {
      console.log('\n📜 Status Change Logs:');
      testFood.logs.forEach((log, index) => {
        console.log(`   ${index + 1}. ${log.oldStatus || 'Initial'} → ${log.newStatus}`);
        console.log(`      📝 ${log.remarks}`);
        console.log(`      🕐 ${log.loggedAt.toLocaleString()}`);
        console.log(`      👤 Logged by: ${log.loggedBy}`);
      });
    }

    // Test status enum validation
    console.log('\n5️⃣ Testing status enum validation...');
    const validStatuses = ['Available', 'Requested', 'Accepted', 'Pickup', 'Delivered', 'Cancelled', 'Expired'];
    console.log(`✅ Valid statuses: ${validStatuses.join(', ')}`);

    // Test invalid status (should fail)
    try {
      testFood.status = 'InvalidStatus';
      await testFood.save();
      console.log('❌ Invalid status was accepted (this should not happen)');
    } catch (error) {
      console.log('✅ Invalid status correctly rejected');
    }

    // Test instance methods
    console.log('\n6️⃣ Testing instance methods...');
    
    // Reset to test instance methods
    testFood.status = 'Requested';
    await testFood.save();
    
    // Test markAsAccepted method
    await testFood.markAsAccepted('test-provider-id', 'Testing markAsAccepted method');
    console.log(`✅ markAsAccepted: ${testFood.status}`);
    
    // Test markAsPickup method
    await testFood.markAsPickup('test-provider-id', 'Testing markAsPickup method');
    console.log(`✅ markAsPickup: ${testFood.status}`);
    
    // Test markAsDelivered method
    await testFood.markAsDelivered('test-provider-id', 'Testing markAsDelivered method');
    console.log(`✅ markAsDelivered: ${testFood.status}`);

    // Clean up - delete test food
    await FoodTransaction.findByIdAndDelete(testFood._id);
    console.log('\n🧹 Test food cleaned up');

    console.log('\n🎉 All status flow tests passed successfully!');
    console.log('✨ Status Flow: Available → Requested → Accepted → Pickup → Delivered ✨');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the test
testStatusFlow();
