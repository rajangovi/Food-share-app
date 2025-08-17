import React, { useState } from 'react'
import GoogleMap from './GoogleMap'
import LocationPicker from './LocationPicker'
import FoodMap from './FoodMap'
import locationService from '../../services/locationService'

const MapTest = () => {
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [testResults, setTestResults] = useState({
    apiKey: null,
    geolocation: null,
    locationService: null
  })

  // Mock food data for testing
  const mockFoodItems = [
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
      category: 'Main Course',
      createdAt: new Date().toISOString()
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
      category: 'Snacks',
      createdAt: new Date().toISOString()
    }
  ]

  const runTests = async () => {
    const results = { ...testResults }

    // Test 1: Check API key configuration
    results.apiKey = locationService.isGoogleMapsApiConfigured()
      ? '✅ Google Maps API key configured'
      : '❌ Google Maps API key not configured'

    // Test 2: Check geolocation support
    results.geolocation = locationService.isGeolocationSupported()
      ? '✅ Geolocation supported'
      : '❌ Geolocation not supported'

    // Test 3: Test location service
    try {
      const position = await locationService.getCurrentPosition()
      results.locationService = `✅ Location service working (${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)})`
    } catch (error) {
      results.locationService = `❌ Location service error: ${error.message}`
    }

    setTestResults(results)
  }

  const handleLocationSelect = (locationData) => {
    setSelectedLocation(locationData)
    console.log('Location selected:', locationData)
  }

  const handleFoodSelect = (food) => {
    console.log('Food selected:', food)
    alert(`Selected: ${food.name}`)
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>🗺️ Google Maps Integration Test</h1>
      
      <div style={{ marginBottom: '2rem' }}>
        <h2>🧪 System Tests</h2>
        <button 
          onClick={runTests}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            marginBottom: '1rem'
          }}
        >
          Run Tests
        </button>
        
        <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '8px' }}>
          <div>{testResults.apiKey || 'Click "Run Tests" to check system status'}</div>
          <div>{testResults.geolocation}</div>
          <div>{testResults.locationService}</div>
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h2>📍 Location Picker Test</h2>
        <LocationPicker
          onLocationSelect={handleLocationSelect}
          height="300px"
        />
        {selectedLocation && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#e7f3ff', borderRadius: '8px' }}>
            <strong>Selected Location:</strong><br />
            Address: {selectedLocation.address}<br />
            Coordinates: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h2>🍽️ Food Map Test</h2>
        <FoodMap
          foodItems={mockFoodItems}
          onFoodSelect={handleFoodSelect}
          height="400px"
        />
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h2>🗺️ Basic Google Map Test</h2>
        <GoogleMap
          center={{ lat: 28.6139, lng: 77.2090 }}
          zoom={13}
          markers={[
            {
              lat: 28.6139,
              lng: 77.2090,
              title: 'Test Marker',
              infoWindow: '<div><h4>Test Location</h4><p>This is a test marker</p></div>'
            }
          ]}
          height="300px"
          allowLocationSelection={true}
          onLocationSelect={(location) => {
            console.log('Map clicked:', location)
            alert(`Clicked: ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`)
          }}
        />
      </div>

      <div style={{ background: '#fff3cd', padding: '1rem', borderRadius: '8px', border: '1px solid #ffeaa7' }}>
        <h3>📝 Setup Instructions</h3>
        <p>If maps are not loading:</p>
        <ol>
          <li>Get a Google Maps API key from <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener noreferrer">Google Cloud Console</a></li>
          <li>Enable Maps JavaScript API, Geocoding API, and Places API</li>
          <li>Add your API key to the .env file as <code>VITE_GOOGLE_MAPS_API_KEY</code></li>
          <li>Restart the development server</li>
        </ol>
        <p>See <code>GOOGLE_MAPS_SETUP.md</code> for detailed instructions.</p>
      </div>
    </div>
  )
}

export default MapTest
