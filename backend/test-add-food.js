// Test script for adding food API
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

// Test data
const testPhone = '9876543210';
const testOTP = '123456';

async function testAddFood() {
  try {
    console.log('🧪 Testing Add Food API...\n');

    // Step 1: Check if phone number exists
    console.log('1. Checking phone number...');
    const checkResponse = await fetch(`${BASE_URL}/auth/check-phone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber: testPhone })
    });
    const checkData = await checkResponse.json();
    console.log('Phone check result:', checkData.data);

    let token;

    if (checkData.data.canLogin && checkData.data.hasProviderAccount) {
      // Step 2a: Login existing provider
      console.log('\n2a. Sending OTP for login...');
      const otpResponse = await fetch(`${BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: testPhone,
          purpose: 'login',
          userType: 'Provider'
        })
      });
      const otpData = await otpResponse.json();
      console.log('OTP sent:', otpData.status);

      // Step 3a: Verify OTP and login
      console.log('\n3a. Verifying OTP and logging in...');
      const loginResponse = await fetch(`${BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: testPhone,
          otp: testOTP,
          purpose: 'login',
          userType: 'Provider'
        })
      });
      const loginData = await loginResponse.json();
      
      if (loginData.status === 'success') {
        token = loginData.data.tokens.accessToken;
        console.log('Login successful! Token obtained.');
      } else {
        console.error('Login failed:', loginData.message);
        return;
      }
    } else {
      // Step 2b: Register new provider
      console.log('\n2b. Sending OTP for registration...');
      const otpResponse = await fetch(`${BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: testPhone,
          purpose: 'registration',
          userType: 'Provider'
        })
      });
      const otpData = await otpResponse.json();
      console.log('OTP sent:', otpData.status);

      // Step 3b: Verify OTP and register
      console.log('\n3b. Verifying OTP and registering...');
      const registerResponse = await fetch(`${BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: testPhone,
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
      const registerData = await registerResponse.json();
      
      if (registerData.status === 'success') {
        token = registerData.data.tokens.accessToken;
        console.log('Registration successful! Token obtained.');
      } else {
        console.error('Registration failed:', registerData.message);
        return;
      }
    }

    // Step 4: Add food item
    console.log('\n4. Adding food item...');
    const foodData = {
      name: "rice samba",
      description: "test",
      quantity: 1,
      availableHours: "1",
      location: "bengalore",
      coordinates: null,
      providerType: "home",
      pricing: "free",
      price: 0,
      category: "Main Course",
      image: "",
      deliveryRadius: 1,
      canDeliver: true
    };

    const addFoodResponse = await fetch(`${BASE_URL}/foods`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(foodData)
    });

    const addFoodData = await addFoodResponse.json();
    
    if (addFoodData.status === 'success') {
      console.log('✅ Food item added successfully!');
      console.log('Food ID:', addFoodData.data._id);
      console.log('Food Name:', addFoodData.data.name);
      console.log('Provider:', addFoodData.data.providerName);
    } else {
      console.error('❌ Failed to add food item:', addFoodData.message);
      if (addFoodData.errors) {
        console.error('Validation errors:', addFoodData.errors);
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testAddFood();
