// Test script for simplified food workflow using only FoodTransaction collection
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    return { response, data };
  } catch (error) {
    console.error('Request failed:', error.message);
    return { error };
  }
}

async function testSimplifiedWorkflow() {
  console.log('🧪 Testing Simplified Food Workflow (Single Collection)...\n');

  try {
    // Test tokens (you'll need to get these from actual login)
    const providerToken = 'YOUR_PROVIDER_TOKEN_HERE';
    const receiverToken = 'YOUR_RECEIVER_TOKEN_HERE';

    console.log('📋 Workflow Steps:');
    console.log('1. Provider adds food → Status: "Available"');
    console.log('2. Receiver requests food → Status: "Requested"');
    console.log('3. Provider accepts → Status: "Ready for Delivery"');
    console.log('4. Food delivered → Status: "Delivered"');
    console.log('');

    // Step 1: Provider adds food
    console.log('1️⃣ Provider adding food...');
    const { data: foodData } = await makeRequest(`${BASE_URL}/foods`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${providerToken}`
      },
      body: JSON.stringify({
        name: 'Homemade Pasta',
        description: 'Fresh pasta with tomato sauce',
        quantity: 3,
        availableHours: '2 hours',
        location: 'Indiranagar, Bangalore',
        coordinates: {
          latitude: 12.9719,
          longitude: 77.6412
        },
        providerType: 'home',
        pricing: 'free',
        price: 0,
        category: 'Main Course',
        canDeliver: true,
        deliveryRadius: 3
      })
    });

    if (foodData.status === 'success') {
      const foodId = foodData.data._id;
      console.log(`✅ Food added! ID: ${foodId}, Status: ${foodData.data.status}`);

      // Step 2: Receiver requests food
      console.log('\n2️⃣ Receiver requesting food...');
      const { data: requestData } = await makeRequest(`${BASE_URL}/foods/${foodId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${receiverToken}`
        },
        body: JSON.stringify({
          status: 'Requested'
        })
      });

      if (requestData.status === 'success') {
        console.log(`✅ Food requested! Status: ${requestData.data.status}`);
        console.log(`   Requested by: ${requestData.data.requestedBy}`);
        console.log(`   Requested at: ${requestData.data.requestedAt}`);

        // Step 3: Provider accepts (marks as ready for delivery)
        console.log('\n3️⃣ Provider accepting request...');
        const { data: acceptData } = await makeRequest(`${BASE_URL}/foods/${foodId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${providerToken}`
          },
          body: JSON.stringify({
            status: 'Ready for Delivery'
          })
        });

        if (acceptData.status === 'success') {
          console.log(`✅ Request accepted! Status: ${acceptData.data.status}`);
          console.log(`   Ready for delivery at: ${acceptData.data.readyForDeliveryAt}`);

          // Step 4: Mark as delivered
          console.log('\n4️⃣ Marking as delivered...');
          const { data: deliveredData } = await makeRequest(`${BASE_URL}/foods/${foodId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${providerToken}`
            },
            body: JSON.stringify({
              status: 'Delivered'
            })
          });

          if (deliveredData.status === 'success') {
            console.log(`✅ Food delivered! Status: ${deliveredData.data.status}`);
            console.log(`   Delivered at: ${deliveredData.data.deliveredAt}`);

            // Final status check
            console.log('\n📊 Final Food Transaction:');
            const { data: finalData } = await makeRequest(`${BASE_URL}/foods/${foodId}`);
            
            if (finalData.status === 'success') {
              const food = finalData.data;
              console.log(`   🆔 ID: ${food._id}`);
              console.log(`   🍽️  Name: ${food.name}`);
              console.log(`   📊 Status: ${food.status}`);
              console.log(`   👨‍🍳 Provider: ${food.providerName}`);
              console.log(`   🕐 Created: ${new Date(food.createdAt).toLocaleString()}`);
              console.log(`   📝 Requested: ${food.requestedAt ? new Date(food.requestedAt).toLocaleString() : 'N/A'}`);
              console.log(`   🚚 Ready: ${food.readyForDeliveryAt ? new Date(food.readyForDeliveryAt).toLocaleString() : 'N/A'}`);
              console.log(`   ✅ Delivered: ${food.deliveredAt ? new Date(food.deliveredAt).toLocaleString() : 'N/A'}`);
            }

            console.log('\n🎉 Simplified workflow completed successfully!');
            console.log('\n💡 Key Benefits:');
            console.log('   ✅ Single collection (FoodTransaction) handles everything');
            console.log('   ✅ Simple status transitions: Available → Requested → Ready for Delivery → Delivered');
            console.log('   ✅ No separate Request collection needed');
            console.log('   ✅ All data in one place for easy querying');

          } else {
            console.error('❌ Failed to mark as delivered:', deliveredData.message);
          }
        } else {
          console.error('❌ Failed to accept request:', acceptData.message);
        }
      } else {
        console.error('❌ Failed to request food:', requestData.message);
      }
    } else {
      console.error('❌ Failed to add food:', foodData.message);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

console.log('🔧 To run this test:');
console.log('1. Get provider and receiver tokens by logging in');
console.log('2. Replace YOUR_PROVIDER_TOKEN_HERE and YOUR_RECEIVER_TOKEN_HERE');
console.log('3. Run: node test-simplified-workflow.js');
console.log('');

// Uncomment to run the test
// testSimplifiedWorkflow();
