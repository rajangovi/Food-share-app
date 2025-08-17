// Test both scenarios: Provider-initiated and Receiver-initiated food transactions
import mongoose from 'mongoose';
import FoodTransaction from './models/FoodTransaction.js';
import dotenv from 'dotenv';

dotenv.config();

async function testBothScenarios() {
  console.log('🧪 Testing Both Food Transaction Scenarios\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database\n');

    // ========================================
    // SCENARIO 1: Provider-Initiated
    // ========================================
    console.log('🎯 SCENARIO 1: Provider-Initiated (Provider adds → Receiver accepts)');
    console.log('📋 Flow: Available → Accepted → Pickup → Delivered\n');

    const scenario1Food = new FoodTransaction({
      _id: `SCENARIO1-${Date.now()}`,
      name: 'Provider Offered Biryani',
      description: 'Provider offers food, receiver accepts directly',
      category: 'Main Course',
      quantity: 1,
      availableHours: '2 hours',
      location: 'Provider Location',
      coordinates: { latitude: 12.9352, longitude: 77.6245 },
      pricing: 'free',
      price: 0,
      providerType: 'home',
      providerId: 'provider-1',
      providerPhone: '9876543210',
      providerName: 'Provider One',
      createdBy: {
        userId: 'user-provider-1',
        id: 'provider-1',
        type: 'Provider',
        name: 'Provider One',
        phone: '9876543210'
      }
    });

    await scenario1Food.save();
    console.log(`1️⃣ Provider adds food: ${scenario1Food.status} ✨`);

    // Receiver directly accepts (Available → Accepted)
    scenario1Food.status = 'Accepted';
    scenario1Food.acceptedAt = new Date();
    scenario1Food.requestedBy = 'receiver-1'; // Set who accepted it
    scenario1Food.addLog('Available', 'Accepted', 'Receiver accepted provider offer directly', 'receiver-1');
    await scenario1Food.save();
    console.log(`2️⃣ Receiver accepts offer: ${scenario1Food.status} ✅`);

    // Provider marks ready for pickup
    scenario1Food.status = 'Pickup';
    scenario1Food.pickupAt = new Date();
    scenario1Food.addLog('Accepted', 'Pickup', 'Provider marked ready for pickup', 'provider-1');
    await scenario1Food.save();
    console.log(`3️⃣ Provider marks ready: ${scenario1Food.status} 🚗`);

    // Mark as delivered
    scenario1Food.status = 'Delivered';
    scenario1Food.deliveredAt = new Date();
    scenario1Food.addLog('Pickup', 'Delivered', 'Food delivered successfully', 'provider-1');
    await scenario1Food.save();
    console.log(`4️⃣ Transaction completed: ${scenario1Food.status} 🎉\n`);

    // ========================================
    // SCENARIO 2: Receiver-Initiated
    // ========================================
    console.log('🎯 SCENARIO 2: Receiver-Initiated (Receiver requests → Provider accepts)');
    console.log('📋 Flow: Available → Requested → Accepted → Pickup → Delivered\n');

    const scenario2Food = new FoodTransaction({
      _id: `SCENARIO2-${Date.now()}`,
      name: 'Requested Pasta',
      description: 'Receiver requests food, provider accepts',
      category: 'Main Course',
      quantity: 1,
      availableHours: '3 hours',
      location: 'Provider Location 2',
      coordinates: { latitude: 12.9352, longitude: 77.6245 },
      pricing: 'free',
      price: 0,
      providerType: 'home',
      providerId: 'provider-2',
      providerPhone: '9876543211',
      providerName: 'Provider Two',
      createdBy: {
        userId: 'user-provider-2',
        id: 'provider-2',
        type: 'Provider',
        name: 'Provider Two',
        phone: '9876543211'
      }
    });

    await scenario2Food.save();
    console.log(`1️⃣ Provider adds food: ${scenario2Food.status} ✨`);

    // Receiver requests food (Available → Requested)
    scenario2Food.status = 'Requested';
    scenario2Food.requestedBy = 'receiver-2';
    scenario2Food.requestedAt = new Date();
    scenario2Food.addLog('Available', 'Requested', 'Receiver requested this food', 'receiver-2');
    await scenario2Food.save();
    console.log(`2️⃣ Receiver requests food: ${scenario2Food.status} 📝`);

    // Provider accepts request (Requested → Accepted)
    scenario2Food.status = 'Accepted';
    scenario2Food.acceptedAt = new Date();
    scenario2Food.addLog('Requested', 'Accepted', 'Provider accepted the request', 'provider-2');
    await scenario2Food.save();
    console.log(`3️⃣ Provider accepts request: ${scenario2Food.status} ✅`);

    // Provider marks ready for pickup
    scenario2Food.status = 'Pickup';
    scenario2Food.pickupAt = new Date();
    scenario2Food.addLog('Accepted', 'Pickup', 'Provider marked ready for pickup', 'provider-2');
    await scenario2Food.save();
    console.log(`4️⃣ Provider marks ready: ${scenario2Food.status} 🚗`);

    // Mark as delivered
    scenario2Food.status = 'Delivered';
    scenario2Food.deliveredAt = new Date();
    scenario2Food.addLog('Pickup', 'Delivered', 'Food delivered successfully', 'receiver-2');
    await scenario2Food.save();
    console.log(`5️⃣ Transaction completed: ${scenario2Food.status} 🎉\n`);

    // ========================================
    // COMPARISON & SUMMARY
    // ========================================
    console.log('📊 COMPARISON SUMMARY\n');

    console.log('🎯 SCENARIO 1 (Provider-Initiated):');
    console.log(`   📝 Steps: ${scenario1Food.logs.length} status changes`);
    console.log(`   ⏱️  Duration: Available → Accepted → Pickup → Delivered`);
    console.log(`   👤 Initiated by: Provider`);
    console.log(`   ✅ Accepted by: Receiver (directly from Available)\n`);

    console.log('🎯 SCENARIO 2 (Receiver-Initiated):');
    console.log(`   📝 Steps: ${scenario2Food.logs.length} status changes`);
    console.log(`   ⏱️  Duration: Available → Requested → Accepted → Pickup → Delivered`);
    console.log(`   👤 Initiated by: Receiver`);
    console.log(`   ✅ Accepted by: Provider (from Requested)\n`);

    // Display detailed logs for both scenarios
    console.log('📜 DETAILED LOGS\n');

    console.log('🎯 Scenario 1 Logs:');
    scenario1Food.logs.forEach((log, index) => {
      console.log(`   ${index + 1}. ${log.oldStatus || 'Initial'} → ${log.newStatus}`);
      console.log(`      📝 ${log.remarks}`);
      console.log(`      👤 By: ${log.loggedBy}`);
    });

    console.log('\n🎯 Scenario 2 Logs:');
    scenario2Food.logs.forEach((log, index) => {
      console.log(`   ${index + 1}. ${log.oldStatus || 'Initial'} → ${log.newStatus}`);
      console.log(`      📝 ${log.remarks}`);
      console.log(`      👤 By: ${log.loggedBy}`);
    });

    // Clean up test data
    await FoodTransaction.findByIdAndDelete(scenario1Food._id);
    await FoodTransaction.findByIdAndDelete(scenario2Food._id);
    console.log('\n🧹 Test data cleaned up');

    console.log('\n🎉 BOTH SCENARIOS TESTED SUCCESSFULLY!');
    console.log('✨ Provider-initiated: Available → Accepted → Pickup → Delivered');
    console.log('✨ Receiver-initiated: Available → Requested → Accepted → Pickup → Delivered');
    console.log('\n✅ The system now supports both workflows seamlessly! 🎯');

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
testBothScenarios();
