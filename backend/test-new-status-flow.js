// Test script for new food status flow: Available → Requested → Accepted → Pickup → Delivered
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

// Test data
const providerPhone = '9876543210';
const receiverPhone = '8123456789';
const testOTP = '123456';

let providerToken, receiverToken, foodId;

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

async function testNewStatusFlow() {
  console.log('🧪 Testing New Food Status Flow: Available → Requested → Accepted → Pickup → Delivered\n');

  try {
    // Step 1: Setup Provider Account
    console.log('1️⃣ Setting up Provider account...');
    
    // Send OTP for provider
    await makeRequest(`${BASE_URL}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber: providerPhone,
        purpose: 'registration',
        userType: 'Provider'
      })
    });

    // Register provider
    const { data: providerAuth } = await makeRequest(`${BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber: providerPhone,
        otp: testOTP,
        purpose: 'registration',
        userType: 'Provider',
        profileData: {
          name: 'Test Provider',
          location: 'Bangalore',
          providerType: 'home'
        }
      })
    });

    if (providerAuth.status === 'success') {
      providerToken = providerAuth.data.tokens.accessToken;
      console.log('✅ Provider registered successfully');
    } else {
      console.log('ℹ️ Provider already exists, logging in...');
      
      await makeRequest(`${BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: providerPhone,
          purpose: 'login',
          userType: 'Provider'
        })
      });

      const { data: loginData } = await makeRequest(`${BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: providerPhone,
          otp: testOTP,
          purpose: 'login',
          userType: 'Provider'
        })
      });

      if (loginData && loginData.data && loginData.data.tokens) {
        providerToken = loginData.data.tokens.accessToken;
        console.log('✅ Provider logged in successfully');
      } else {
        console.error('❌ Provider login failed:', loginData);
        return;
      }
    }

    // Step 2: Setup Receiver Account
    console.log('\n2️⃣ Setting up Receiver account...');
    
    // Send OTP for receiver
    await makeRequest(`${BASE_URL}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber: receiverPhone,
        purpose: 'registration',
        userType: 'Receiver'
      })
    });

    // Register receiver
    const { data: receiverAuth } = await makeRequest(`${BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber: receiverPhone,
        otp: testOTP,
        purpose: 'registration',
        userType: 'Receiver',
        profileData: {
          name: 'Test Receiver',
          location: 'Bangalore'
        }
      })
    });

    if (receiverAuth.status === 'success') {
      receiverToken = receiverAuth.data.tokens.accessToken;
      console.log('✅ Receiver registered successfully');
    } else {
      console.log('ℹ️ Receiver already exists, logging in...');
      
      await makeRequest(`${BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: receiverPhone,
          purpose: 'login',
          userType: 'Receiver'
        })
      });

      const { data: loginData } = await makeRequest(`${BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: receiverPhone,
          otp: testOTP,
          purpose: 'login',
          userType: 'Receiver'
        })
      });

      if (loginData && loginData.data && loginData.data.tokens) {
        receiverToken = loginData.data.tokens.accessToken;
        console.log('✅ Receiver logged in successfully');
      } else {
        console.error('❌ Receiver login failed:', loginData);
        return;
      }
    }

    // Step 3: Provider adds food (Status: Available)
    console.log('\n3️⃣ Provider adding food item...');
    const { data: foodData } = await makeRequest(`${BASE_URL}/foods`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${providerToken}`
      },
      body: JSON.stringify({
        name: 'Delicious Biryani',
        description: 'Homemade chicken biryani with raita',
        quantity: 2,
        availableHours: '2 hours',
        location: 'Koramangala, Bangalore',
        coordinates: {
          latitude: 12.9352,
          longitude: 77.6245
        },
        providerType: 'home',
        pricing: 'free',
        price: 0,
        category: 'Main Course',
        canDeliver: true,
        deliveryRadius: 5
      })
    });

    if (foodData.status === 'success') {
      foodId = foodData.data._id;
      console.log(`✅ Food added successfully! ID: ${foodId}`);
      console.log(`   Status: ${foodData.data.status} ✨`);
    } else {
      console.error('❌ Failed to add food:', foodData.message);
      return;
    }

    // Step 4: Receiver requests food (Status: Available → Requested)
    console.log('\n4️⃣ Receiver requesting food...');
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
      console.log('✅ Food requested successfully!');
      console.log(`   Status: ${requestData.data.status} 📝`);
      console.log(`   Requested by: ${requestData.data.requestedBy}`);
      console.log(`   Requested at: ${requestData.data.requestedAt}`);
    } else {
      console.error('❌ Failed to request food:', requestData.message);
      return;
    }

    // Step 5: Provider accepts request (Status: Requested → Accepted)
    console.log('\n5️⃣ Provider accepting request...');
    const { data: acceptData } = await makeRequest(`${BASE_URL}/foods/${foodId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${providerToken}`
      },
      body: JSON.stringify({
        status: 'Accepted'
      })
    });

    if (acceptData.status === 'success') {
      console.log('✅ Request accepted successfully!');
      console.log(`   Status: ${acceptData.data.status} ✅`);
      console.log(`   Accepted at: ${acceptData.data.acceptedAt}`);
    } else {
      console.error('❌ Failed to accept request:', acceptData.message);
      return;
    }

    // Step 6: Provider marks as ready for pickup (Status: Accepted → Pickup)
    console.log('\n6️⃣ Provider marking as ready for pickup...');
    const { data: pickupData } = await makeRequest(`${BASE_URL}/foods/${foodId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${providerToken}`
      },
      body: JSON.stringify({
        status: 'Pickup'
      })
    });

    if (pickupData.status === 'success') {
      console.log('✅ Food marked ready for pickup!');
      console.log(`   Status: ${pickupData.data.status} 🚗`);
      console.log(`   Pickup ready at: ${pickupData.data.pickupAt}`);
    } else {
      console.error('❌ Failed to mark as pickup:', pickupData.message);
      return;
    }

    // Step 7: Provider/Receiver marks as delivered (Status: Pickup → Delivered)
    console.log('\n7️⃣ Marking as delivered...');
    const { data: deliveredData } = await makeRequest(`${BASE_URL}/foods/${foodId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${providerToken}` // Either provider or receiver can mark as delivered
      },
      body: JSON.stringify({
        status: 'Delivered'
      })
    });

    if (deliveredData.status === 'success') {
      console.log('✅ Food transaction completed successfully!');
      console.log(`   Status: ${deliveredData.data.status} 🎉`);
      console.log(`   Delivered at: ${deliveredData.data.deliveredAt}`);
    } else {
      console.error('❌ Failed to mark as delivered:', deliveredData.message);
      return;
    }

    // Step 8: Display final food item data with logs
    console.log('\n8️⃣ Final food item data:');
    const { data: finalData } = await makeRequest(`${BASE_URL}/foods/${foodId}`);
    
    if (finalData.status === 'success') {
      const food = finalData.data;
      console.log('📋 Complete Food Transaction Details:');
      console.log(`   🆔 ID: ${food._id}`);
      console.log(`   🍽️  Name: ${food.name}`);
      console.log(`   📍 Location: ${food.location}`);
      console.log(`   👨‍🍳 Provider: ${food.providerName}`);
      console.log(`   📱 Provider Phone: ${food.providerPhone}`);
      console.log(`   📊 Final Status: ${food.status}`);
      console.log(`   🕐 Created: ${new Date(food.createdAt).toLocaleString()}`);
      console.log(`   📝 Requested: ${food.requestedAt ? new Date(food.requestedAt).toLocaleString() : 'N/A'}`);
      console.log(`   ✅ Accepted: ${food.acceptedAt ? new Date(food.acceptedAt).toLocaleString() : 'N/A'}`);
      console.log(`   🚗 Pickup Ready: ${food.pickupAt ? new Date(food.pickupAt).toLocaleString() : 'N/A'}`);
      console.log(`   🎉 Delivered: ${food.deliveredAt ? new Date(food.deliveredAt).toLocaleString() : 'N/A'}`);
      
      if (food.logs && food.logs.length > 0) {
        console.log('\n📜 Status Change Logs:');
        food.logs.forEach((log, index) => {
          console.log(`   ${index + 1}. ${log.oldStatus || 'Initial'} → ${log.newStatus}`);
          console.log(`      📝 ${log.remarks}`);
          console.log(`      🕐 ${new Date(log.loggedAt).toLocaleString()}`);
          console.log(`      👤 Logged by: ${log.loggedBy}`);
        });
      }
    }

    console.log('\n🎉 New status flow test completed successfully!');
    console.log('✨ Status Flow: Available → Requested → Accepted → Pickup → Delivered ✨');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testNewStatusFlow();
