import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import mapboxService from '../../services/mapboxService'
import LocationPicker from '../Map/LocationPicker'
import './RequestFood.css'

const RequestFood = () => {
  const { user } = useAuth()
  const { addFoodRequest } = useFood()
  
  const [formData, setFormData] = useState({
    foodType: '',
    category: '',
    servings: 1,
    preferredTime: '',
    urgency: 'normal',
    notes: '',
    maxDistance: 5, // km
    pricing: 'any', // 'free', 'paid', 'any'
    location: '',
    coordinates: null // Store lat/lng
  })

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')
  const [showLocationPicker, setShowLocationPicker] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationError, setLocationError] = useState('')

  const categories = [
    'Main Course',
    'Snacks',
    'Desserts',
    'Beverages',
    'Breakfast',
    'Lunch',
    'Dinner',
    'Fruits',
    'Vegetables',
    'Other'
  ]

  // Location handling functions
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
      setLocationError(error.message || 'Failed to get current location')
    } finally {
      setLocationLoading(false)
    }
  }

  const handleLocationSelect = async (location) => {
    try {
      setLocationLoading(true)
      setLocationError('')

      // Get address for the selected coordinates
      const addressData = await mapboxService.getAddressFromCoordinates(
        location.lat,
        location.lng
      )

      const formattedAddress = mapboxService.formatAddressForDisplay(addressData)

      setFormData(prev => ({
        ...prev,
        location: formattedAddress || addressData.fullAddress,
        coordinates: {
          latitude: location.lat,
          longitude: location.lng
        }
      }))

      console.log('Location selected:', { location, addressData })
    } catch (error) {
      console.error('Error getting address for selected location:', error)
      setLocationError('Failed to get address for selected location')
    } finally {
      setLocationLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.foodType.trim()) {
      newErrors.foodType = 'Please specify what type of food you need'
    }

    if (!formData.category) {
      newErrors.category = 'Please select a food category'
    }

    if (!formData.servings || formData.servings < 1) {
      newErrors.servings = 'Please specify number of servings needed'
    }

    if (!formData.preferredTime) {
      newErrors.preferredTime = 'Please specify when you need the food'
    } else {
      const selectedTime = new Date(formData.preferredTime)
      const now = new Date()
      if (selectedTime <= now) {
        newErrors.preferredTime = 'Please select a future time'
      }
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Please specify your location for pickup'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const getMinDateTime = () => {
    const now = new Date()
    now.setMinutes(now.getMinutes() + 30) // Minimum 30 minutes from now
    return now.toISOString().slice(0, 16)
  }

  const getMaxDateTime = () => {
    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 7) // Maximum 7 days from now
    return maxDate.toISOString().slice(0, 16)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setSubmitMessage('')

    try {
      // Create a food request entry in history
      const requestData = {
        id: `request-${Date.now()}`,
        type: 'request',
        requesterId: user.id || user.userId,
        requesterName: user.name,
        requesterPhone: user.phoneNumber,
        foodType: formData.foodType,
        category: formData.category,
        servings: parseInt(formData.servings),
        preferredTime: formData.preferredTime,
        urgency: formData.urgency,
        notes: formData.notes,
        maxDistance: formData.maxDistance,
        pricing: formData.pricing,
        location: formData.location,
        coordinates: formData.coordinates,
        status: 'Requested',
        requestedAt: new Date().toISOString()
      }

      // Save the food request using context
      const result = await addFoodRequest(requestData)

      if (result.success) {
        setSubmitMessage('Food request submitted successfully! Providers in your area will be notified.')

        // Reset form after successful submission
        setFormData({
          foodType: '',
          category: '',
          servings: 1,
          preferredTime: '',
          urgency: 'normal',
          notes: '',
          maxDistance: 5,
          pricing: 'any',
          location: '',
          coordinates: null
        })
        setShowLocationPicker(false)
        setLocationError('')
      } else {
        setSubmitMessage(`Failed to submit food request: ${result.error || 'Please try again.'}`)
      }

    } catch (error) {
      console.error('Error submitting food request:', error)
      setSubmitMessage('Failed to submit food request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="request-food-container">
      <div className="request-food-header">
        <h2>Request Food</h2>
        <p>Let providers know what food you need and when you need it</p>
      </div>

      {submitMessage && (
        <div className={`submit-message ${submitMessage.includes('successfully') ? 'success' : 'error'}`}>
          {submitMessage}
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div className="submit-message error">
          Please fill in all required fields to submit your request.
        </div>
      )}

      <div className="request-food-form-container">
        <form onSubmit={handleSubmit} className="request-food-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="foodType">
                What food do you need? *
              </label>
              <input
                type="text"
                id="foodType"
                name="foodType"
                value={formData.foodType}
                onChange={handleChange}
                placeholder="e.g., Biryani, Sandwich, Home-cooked meal..."
                required
              />
              {errors.foodType && <span className="error">{errors.foodType}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="category">
                Food Category *
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                style={{ minHeight: '44px' }}
              >
                <option value="">Select category</option>
                <option value="Main Course">Main Course</option>
                <option value="Snacks">Snacks</option>
                <option value="Desserts">Desserts</option>
                <option value="Beverages">Beverages</option>
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Fruits">Fruits</option>
                <option value="Vegetables">Vegetables</option>
                <option value="Other">Other</option>
              </select>
              {errors.category && <span className="error">{errors.category}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="servings">
              Number of Servings *
            </label>
            <input
              type="number"
              id="servings"
              name="servings"
              value={formData.servings}
              onChange={handleChange}
              min="1"
              max="20"
              required
              style={{ maxWidth: '200px' }}
            />
            {errors.servings && <span className="error">{errors.servings}</span>}
          </div>

          <div className="form-group">
            <label>Your Location (for pickup) *</label>
            <div className="location-input-group">
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Your area/address for pickup"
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
            {errors.location && <span className="error">{errors.location}</span>}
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

          <div className="form-group">
            <label htmlFor="preferredTime">
              When do you need it? *
            </label>
            <input
              type="datetime-local"
              id="preferredTime"
              name="preferredTime"
              value={formData.preferredTime}
              onChange={handleChange}
              min={getMinDateTime()}
              max={getMaxDateTime()}
              required
            />
            {errors.preferredTime && <span className="error">{errors.preferredTime}</span>}
            <small className="help-text">
              Select a time between 30 minutes from now and 7 days ahead
            </small>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="urgency">
                Urgency Level
              </label>
              <select
                id="urgency"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
              >
                <option value="low">Low - Can wait</option>
                <option value="normal">Normal</option>
                <option value="high">High - Needed soon</option>
                <option value="urgent">Urgent - Immediate need</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="pricing">
                Pricing Preference
              </label>
              <select
                id="pricing"
                name="pricing"
                value={formData.pricing}
                onChange={handleChange}
              >
                <option value="any">Any (Free or Paid)</option>
                <option value="free">Free only</option>
                <option value="paid">Willing to pay</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="maxDistance">
              Maximum Distance (km)
            </label>
            <input
              type="range"
              id="maxDistance"
              name="maxDistance"
              value={formData.maxDistance}
              onChange={handleChange}
              min="1"
              max="20"
              step="1"
            />
            <div className="range-value">{formData.maxDistance} km</div>
          </div>

          <div className="form-group">
            <label htmlFor="notes">
              Additional Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any special requirements, dietary restrictions, or additional information..."
              rows="4"
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Food Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RequestFood
