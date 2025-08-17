import React from 'react'
import FoodMap from './FoodMap'

const FoodMapTest = () => {
  // Test data to verify the FoodMap component works
  const testFoodItems = [
    {
      id: 1,
      name: 'Homemade Biryani',
      description: 'Delicious chicken biryani with raita',
      quantity: 4,
      availableHours: '2-4 PM',
      location: 'Sector 15, Noida',
      coordinates: { latitude: 28.6139, longitude: 77.2090 },
      pricing: 'free',
      providerType: 'home',
      providerName: 'Priya Sharma',
      category: 'Main Course'
    },
    {
      id: 2,
      name: 'Fresh Samosas',
      description: 'Crispy vegetable samosas',
      quantity: 8,
      availableHours: '5-7 PM',
      location: 'Connaught Place, Delhi',
      coordinates: { latitude: 28.6304, longitude: 77.2177 },
      pricing: 'paid',
      price: 50,
      providerType: 'hotel',
      providerName: 'Delhi Snacks Corner',
      category: 'Snacks'
    },
    {
      id: 3,
      name: 'Leftover Pizza',
      description: 'Half margherita pizza from yesterday',
      quantity: 2,
      availableHours: '1-3 PM',
      location: 'Gurgaon Sector 29',
      coordinates: { latitude: 28.4595, longitude: 77.0266 },
      pricing: 'free',
      providerType: 'home',
      providerName: 'Rahul Kumar',
      category: 'Fast Food'
    }
  ]

  const handleFoodSelect = (food) => {
    console.log('Food selected:', food)
    alert(`Selected: ${food.name}\nLocation: ${food.location}\nProvider: ${food.providerName}`)
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>🍽️ FoodMap Component Test</h1>
      
      <div style={{ marginBottom: '1rem' }}>
        <p>This test verifies that the FoodMap component works correctly after fixing the function hoisting issue.</p>
        <p><strong>Test Items:</strong> {testFoodItems.length} food items with different types and pricing</p>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h2>📍 Food Locations Map</h2>
        <FoodMap
          foodItems={testFoodItems}
          onFoodSelect={handleFoodSelect}
          height="500px"
          showCurrentLocation={true}
        />
      </div>

      <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '8px' }}>
        <h3>🧪 Test Instructions</h3>
        <ol>
          <li>The map should load without any console errors</li>
          <li>You should see 3 markers on the map with different colors:
            <ul>
              <li>🟢 Green markers for free food</li>
              <li>🔵 Blue markers for home cooks (paid)</li>
              <li>🟠 Orange markers for restaurants</li>
            </ul>
          </li>
          <li>Click on any marker to see food details in a popup</li>
          <li>Click "Request Food" button in popup to test selection</li>
          <li>Check browser console for any errors</li>
        </ol>
      </div>

      <div style={{ marginTop: '1rem', background: '#e7f3ff', padding: '1rem', borderRadius: '8px' }}>
        <h3>✅ Expected Behavior</h3>
        <ul>
          <li>No "Cannot access 'createPopupContent' before initialization" errors</li>
          <li>All markers display correctly with proper colors</li>
          <li>Popups show complete food information</li>
          <li>Food selection works when clicking "Request Food"</li>
        </ul>
      </div>
    </div>
  )
}

export default FoodMapTest
