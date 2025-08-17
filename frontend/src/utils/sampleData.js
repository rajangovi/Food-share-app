// Sample food data for testing the request functionality
export const sampleFoodData = [
  {
    id: 1,
    name: 'Homemade Biryani',
    description: 'Delicious chicken biryani with raita and pickle. Made with basmati rice and authentic spices.',
    quantity: 4,
    availableHours: '2-4 PM',
    location: 'Sector 15, Noida',
    coordinates: { latitude: 28.6139, longitude: 77.2090 },
    pricing: 'free',
    price: 0,
    providerType: 'home',
    providerId: 'demo-provider-123',
    providerName: 'Priya Sharma',
    providerPhone: '9876543210',
    category: 'Main Course',
    status: 'available',
    createdAt: new Date().toISOString(),
    deliveryRadius: 5,
    canDeliver: true
  },
  {
    id: 2,
    name: 'Fresh Samosas',
    description: 'Crispy vegetable samosas with mint chutney. Perfect evening snack.',
    quantity: 8,
    availableHours: '5-7 PM',
    location: 'Connaught Place, Delhi',
    coordinates: { latitude: 28.6304, longitude: 77.2177 },
    pricing: 'paid',
    price: 50,
    providerType: 'hotel',
    providerId: 'demo-provider-123',
    providerName: 'Delhi Snacks Corner',
    providerPhone: '9876543211',
    category: 'Snacks',
    status: 'available',
    createdAt: new Date().toISOString(),
    deliveryRadius: 3,
    canDeliver: true
  },
  {
    id: 3,
    name: 'Mixed Vegetable Curry',
    description: 'Healthy mixed vegetable curry with rice. Suitable for vegetarians.',
    quantity: 6,
    availableHours: '12-2 PM',
    location: 'Gurgaon Sector 21',
    coordinates: { latitude: 28.4595, longitude: 77.0266 },
    pricing: 'free',
    price: 0,
    providerType: 'home',
    providerId: 'demo-provider-123',
    providerName: 'Rajesh Kumar',
    providerPhone: '9876543212',
    category: 'Main Course',
    status: 'available',
    createdAt: new Date().toISOString(),
    deliveryRadius: 4,
    canDeliver: false
  },
  {
    id: 4,
    name: 'Fruit Salad',
    description: 'Fresh seasonal fruit salad with honey dressing. Healthy and refreshing.',
    quantity: 3,
    availableHours: '10-12 PM',
    location: 'Dwarka Sector 10',
    coordinates: { latitude: 28.5921, longitude: 77.0460 },
    pricing: 'negotiable',
    price: null,
    providerType: 'home',
    providerId: 'provider4',
    providerName: 'Sunita Devi',
    providerPhone: '9876543213',
    category: 'Fruits',
    status: 'available',
    createdAt: new Date().toISOString(),
    deliveryRadius: 2,
    canDeliver: true
  },
  {
    id: 5,
    name: 'Pasta with Marinara',
    description: 'Delicious pasta with homemade marinara sauce and herbs.',
    quantity: 5,
    availableHours: '7-9 PM',
    location: 'Vasant Kunj',
    coordinates: { latitude: 28.5244, longitude: 77.1588 },
    pricing: 'paid',
    price: 120,
    providerType: 'restaurant',
    providerId: 'provider5',
    providerName: 'Italian Corner',
    providerPhone: '9876543214',
    category: 'Main Course',
    status: 'available',
    createdAt: new Date().toISOString(),
    deliveryRadius: 6,
    canDeliver: true
  },
  // Add some items with different statuses for testing
  {
    id: 6,
    name: 'Homemade Dal Rice',
    description: 'Nutritious dal rice with vegetables',
    quantity: 3,
    location: 'Karol Bagh, Delhi',
    coordinates: { latitude: 28.6519, longitude: 77.1909 },
    availableHours: '1:00 PM - 3:00 PM',
    pricing: 'free',
    price: 0,
    providerType: 'home',
    providerId: 'demo-provider-123',
    providerName: 'Priya Sharma',
    providerPhone: '9876543210',
    category: 'Main Course',
    status: 'Accepted',
    createdAt: new Date().toISOString(),
    deliveryRadius: 3,
    canDeliver: true
  },
  {
    id: 7,
    name: 'Fresh Fruit Salad',
    description: 'Mixed seasonal fruits',
    quantity: 2,
    location: 'Lajpat Nagar, Delhi',
    coordinates: { latitude: 28.5677, longitude: 77.2431 },
    availableHours: '11:00 AM - 1:00 PM',
    pricing: 'free',
    price: 0,
    providerType: 'home',
    providerId: 'demo-provider-123',
    providerName: 'Priya Sharma',
    providerPhone: '9876543210',
    category: 'Fruits',
    status: 'Ready for Pickup',
    createdAt: new Date().toISOString(),
    deliveryRadius: 2,
    canDeliver: false
  },
  // Add a delivered item for testing history
  {
    id: 8,
    name: 'Homemade Chapati',
    description: 'Fresh wheat chapatis',
    quantity: 10,
    location: 'Rohini, Delhi',
    coordinates: { latitude: 28.7041, longitude: 77.1025 },
    availableHours: '8:00 PM - 10:00 PM',
    pricing: 'free',
    price: 0,
    providerType: 'home',
    providerId: 'demo-provider-123',
    providerName: 'Priya Sharma',
    providerPhone: '9876543210',
    category: 'Main Course',
    status: 'Delivered',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
    updatedAt: new Date().toISOString(),
    deliveryRadius: 3,
    canDeliver: true
  }
]

// Sample request data for testing
export const sampleRequestData = [
  {
    id: 'request-1703123456789',
    type: 'request',
    requesterId: 'demo-receiver-456',
    requesterName: 'Rahul Kumar',
    requesterPhone: '9876543212',
    foodType: 'Pasta',
    category: 'Main Course',
    servings: 2,
    preferredTime: '7:00 PM - 9:00 PM',
    urgency: 'normal',
    notes: 'Looking for vegetarian pasta, preferably with white sauce',
    maxDistance: 5,
    pricing: 'any',
    status: 'Requested',
    requestedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    id: 'request-1703123456790',
    type: 'request',
    requesterId: 'demo-receiver-457',
    requesterName: 'Sneha Patel',
    requesterPhone: '9876543213',
    foodType: 'South Indian Breakfast',
    category: 'Breakfast',
    servings: 3,
    preferredTime: '8:00 AM - 10:00 AM',
    urgency: 'urgent',
    notes: 'Need idli, dosa or similar South Indian breakfast for family',
    maxDistance: 3,
    pricing: 'free',
    status: 'Requested',
    requestedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 minutes ago
  }
]

// Function to initialize sample data in localStorage
export const initializeSampleData = () => {
  const existingFoodData = localStorage.getItem('foodshare_foods')
  const existingHistoryData = localStorage.getItem('foodshare_history')

  console.log('Checking existing food data:', existingFoodData)
  console.log('Checking existing history data:', existingHistoryData)

  if (!existingFoodData || JSON.parse(existingFoodData).length === 0) {
    localStorage.setItem('foodshare_foods', JSON.stringify(sampleFoodData))
    console.log('Sample food data initialized with', sampleFoodData.length, 'items')
  } else {
    console.log('Sample food data already exists:', JSON.parse(existingFoodData).length, 'items')
  }

  if (!existingHistoryData || JSON.parse(existingHistoryData).length === 0) {
    localStorage.setItem('foodshare_history', JSON.stringify(sampleRequestData))
    console.log('Sample request data initialized with', sampleRequestData.length, 'items')
  } else {
    console.log('Sample history data already exists:', JSON.parse(existingHistoryData).length, 'items')
  }
}

// Function to force reinitialize sample data (for fixing provider IDs)
export const forceReinitializeSampleData = () => {
  localStorage.setItem('foodshare_foods', JSON.stringify(sampleFoodData))
  localStorage.setItem('foodshare_history', JSON.stringify(sampleRequestData))
  console.log('Sample food data force reinitialized with', sampleFoodData.length, 'items')
  console.log('Sample request data force reinitialized with', sampleRequestData.length, 'items')
}

// Function to clear all data (for testing)
export const clearSampleData = () => {
  localStorage.removeItem('foodshare_foods')
  localStorage.removeItem('foodshare_history')
  console.log('Sample data cleared')
}

// Function to clear and reinitialize all sample data
export const resetSampleData = () => {
  clearSampleData()
  localStorage.setItem('foodshare_foods', JSON.stringify(sampleFoodData))
  localStorage.setItem('foodshare_history', JSON.stringify(sampleRequestData))
  console.log('Sample data reset with', sampleFoodData.length, 'food items and', sampleRequestData.length, 'requests')
}
