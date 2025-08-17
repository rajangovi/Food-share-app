import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import mapboxService from '../../services/mapboxService'
import LocationPicker from '../Map/LocationPicker'
import './AddFood.css'

const AddFood = () => {
  const { user } = useAuth()
  const { addFood } = useFood()
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    quantity: '',
    availableHours: '',
    location: '',
    coordinates: null, // Store lat/lng
    providerType: 'home', // 'home' or 'hotel'
    pricing: 'free', // 'free' or 'paid'
    price: '',
    category: '',
    image: '',
    deliveryRadius: 1, // Default 1 km delivery radius
    canDeliver: true // Provider can deliver by default
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationError, setLocationError] = useState('')
  const [showLocationPicker, setShowLocationPicker] = useState(false)

  const categories = [
    'Main Course',
    'Snacks',
    'Desserts',
    'Beverages',
    'Fruits',
    'Vegetables',
    'Bakery Items',
    'Other'
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const fetchCurrentLocation = async () => {
    setLocationLoading(true)
    setLocationError('')

    try {
      // Check if geolocation is supported
      if (!mapboxService.isGeolocationSupported()) {
        throw new Error('Geolocation is not supported by your browser')
      }

      // Get current location with address
      const locationData = await mapboxService.getCurrentLocationWithAddress()

      // Format address for display
      const formattedAddress = mapboxService.formatAddressForDisplay(locationData)

      // Update form data
      setFormData(prev => ({
        ...prev,
        location: formattedAddress || locationData.fullAddress,
        coordinates: locationData.coordinates
      }))

      console.log('Location fetched successfully:', locationData)
    } catch (error) {
      console.error('Location fetch error:', error)

      // Show user-friendly error messages
      if (error.message.includes('denied')) {
        setLocationError('Location access denied. Please enable location permissions and try again.')
      } else if (error.message.includes('access token')) {
        setLocationError('Location service not configured. Please enter your address manually.')
      } else if (error.message.includes('geocoding failed') || error.message.includes('No address found')) {
        // Still set the coordinates even if address lookup fails
        try {
          const position = await mapboxService.getCurrentPosition()
          setFormData(prev => ({
            ...prev,
            location: `Lat: ${position.latitude.toFixed(6)}, Lng: ${position.longitude.toFixed(6)}`,
            coordinates: {
              latitude: position.latitude,
              longitude: position.longitude
            }
          }))
          setLocationError('Location detected but address lookup failed. You can edit the location manually.')
        } catch (positionError) {
          setLocationError('Unable to fetch location. Please enter your address manually.')
        }
      } else {
        setLocationError('Unable to fetch location. Please enter your address manually.')
      }
    } finally {
      setLocationLoading(false)
    }
  }

  const handleLocationSelect = (locationData) => {
    setFormData(prev => ({
      ...prev,
      location: locationData.address,
      coordinates: {
        latitude: locationData.lat,
        longitude: locationData.lng
      }
    }))
    setLocationError('')
    setShowLocationPicker(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log('Form submitted!')
    console.log('Form data:', formData)
    console.log('User:', user)

    setLoading(true)
    setError('')

    try {
      const foodData = {
        ...formData,
        providerId: user.id || user.userId,
        providerPhone: user.phoneNumber,
        providerName: user.name || 'Anonymous',
        quantity: parseInt(formData.quantity),
        price: formData.pricing === 'paid' ? (formData.price ? parseFloat(formData.price) : null) : 0,
        coordinates: formData.coordinates // Include coordinates if available
      }

      console.log('Adding food with data:', foodData)
      const result = await addFood(foodData)

      if (result.success) {
        setSuccess(true)
        console.log('Food added successfully:', result.data)

        // Reset form
        setFormData({
          name: '',
          description: '',
          quantity: '',
          availableHours: '',
          location: '',
          coordinates: null,
          providerType: 'home',
          pricing: 'free',
          price: '',
          category: '',
          image: '',
          deliveryRadius: 1,
          canDeliver: true
        })
      } else {
        setError(result.error || 'Failed to add food item')
        console.error('Failed to add food:', result.error)
      }

      // Reset location state
      setLocationError('')
      
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      console.error('Error adding food:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-food-container">
      <div className="add-food-header">
        <h2>Add Food Item</h2>
        <p>Share your food with the community</p>
      </div>

      {success && (
        <div className="success-message">
          ✅ Food item added successfully!
        </div>
      )}

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="add-food-form">
        <div className="form-row">
          <div className="form-group">
            <label>Food Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Homemade Biryani"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
            >
              <option value="">Select category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe your food item..."
            rows="3"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Quantity (servings) *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              placeholder="e.g., 4"
              min="1"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Available Hours *</label>
            <input
              type="text"
              name="availableHours"
              value={formData.availableHours}
              onChange={handleInputChange}
              placeholder="e.g., 2-4 PM or 2 hours"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Location *</label>
          <div className="location-input-group">
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="Your area/address"
              required
            />
            <button
              type="button"
              onClick={fetchCurrentLocation}
              disabled={locationLoading}
              className="location-btn"
              title="Get current location"
            >
              {locationLoading ? '📍...' : '📍'}
            </button>
            <button
              type="button"
              onClick={() => setShowLocationPicker(!showLocationPicker)}
              className="map-btn"
              title="Select location on map"
            >
              🗺️
            </button>
          </div>
          {locationError && (
            <div className="location-error">
              ⚠️ {locationError}
            </div>
          )}
          {formData.coordinates && (
            <div className="location-success">
              ✅ Location detected successfully
            </div>
          )}
        </div>

        {showLocationPicker && (
          <div className="location-picker-section">
            <LocationPicker
              onLocationSelect={handleLocationSelect}
              initialLocation={formData.coordinates ? {
                lat: formData.coordinates.latitude,
                lng: formData.coordinates.longitude
              } : null}
              height="350px"
            />
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>Provider Type *</label>
            <select
              name="providerType"
              value={formData.providerType}
              onChange={handleInputChange}
              required
            >
              <option value="home">Home Cook</option>
              <option value="hotel">Hotel/Restaurant</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Pricing *</label>
            <select
              name="pricing"
              value={formData.pricing}
              onChange={handleInputChange}
              required
            >
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        {formData.pricing === 'paid' && (
          <div className="form-group">
            <label>Price (₹)</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="Enter price (optional)"
              min="0"
              step="0.01"
            />
            <small className="field-hint">Leave empty if price is negotiable</small>
          </div>
        )}

        <div className="form-section">
          <h3>Delivery Settings</h3>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="canDeliver"
                checked={formData.canDeliver}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  canDeliver: e.target.checked
                }))}
              />
              <span className="checkbox-text">I can deliver food to receivers</span>
            </label>
            <small className="field-hint">Check this if you're willing to deliver food within your area</small>
          </div>

          {formData.canDeliver && (
            <div className="form-group">
              <label>Delivery Radius (km) *</label>
              <select
                name="deliveryRadius"
                value={formData.deliveryRadius}
                onChange={handleInputChange}
                required
              >
                <option value={1}>1 km - Nearby area only</option>
                <option value={2}>2 km - Local neighborhood</option>
                <option value={3}>3 km - Extended area</option>
                <option value={4}>4 km - Wider coverage</option>
                <option value={5}>5 km - Maximum range</option>
              </select>
              <small className="field-hint">Only receivers within this distance will see your food</small>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={loading}
            className="submit-btn"
            onClick={() => console.log('Submit button clicked!')}
          >
            {loading ? 'Adding...' : 'Add Food Item'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddFood
