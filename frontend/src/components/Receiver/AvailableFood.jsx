import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import mapboxService from '../../services/mapboxService'
import { filterFoodsByDeliveryRange, sortFoodsByDistance, formatDistance, calculateDistance } from '../../utils/distanceUtils'
import FoodMap from '../Map/FoodMap'
import { forceReinitializeSampleData } from '../../utils/sampleData'


import './AvailableFood.css'

const AvailableFood = () => {
  const { user } = useAuth()
  const { getAvailableFoods, acceptFood, foods } = useFood()

  const [filters, setFilters] = useState({
    category: '',
    pricing: '',
    providerType: '',
    search: ''
  })

  // Modal state for food request


  const [receiverLocation, setReceiverLocation] = useState(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [showNearbyOnly, setShowNearbyOnly] = useState(false)
  const [viewMode, setViewMode] = useState('list') // 'list' or 'map'

  
  // Clean up any invalid food data
  const cleanAvailableFoods = () => {
    const foods = getAvailableFoods()
    return foods.filter(food =>
      food &&
      food.id &&
      food.name &&
      food.name.trim() !== '' &&
      food.status &&
      (food.status === 'available' || food.status === 'Available') &&
      food.providerName &&
      food.location
    )
  }

  const availableFoods = cleanAvailableFoods()

  // Debug logging
  console.log('AvailableFood - All foods from context:', foods)
  console.log('AvailableFood - Raw foods from context:', getAvailableFoods())
  console.log('AvailableFood - Cleaned available foods:', availableFoods)
  console.log('AvailableFood - Available foods count:', availableFoods.length)
  console.log('AvailableFood - User:', user)



  // Fetch receiver's location on component mount
  useEffect(() => {
    // Clean up localStorage if there are any corrupted food entries
    const cleanupLocalStorage = () => {
      try {
        const foods = JSON.parse(localStorage.getItem('foodshare_foods') || '[]')
        const validFoods = foods.filter(food =>
          food &&
          food.id &&
          food.name &&
          food.name.trim() !== ''
        )
        if (validFoods.length !== foods.length) {
          console.log('Cleaning up corrupted food entries from localStorage')
          localStorage.setItem('foodshare_foods', JSON.stringify(validFoods))
        }
      } catch (error) {
        console.error('Error cleaning localStorage:', error)
        localStorage.removeItem('foodshare_foods')
      }
    }

    cleanupLocalStorage()

    const fetchLocation = async () => {
      try {
        setLocationLoading(true)
        const locationData = await mapboxService.getCurrentLocationWithAddress()
        setReceiverLocation(locationData.coordinates)
        setShowNearbyOnly(true) // Auto-enable nearby filter when location is available
      } catch (error) {
        console.log('Location not available:', error.message)
        // Continue without location - show all food items
      } finally {
        setLocationLoading(false)
      }
    }

    fetchLocation()
  }, [])
  
  // Apply basic filters first
  let filteredFoods = availableFoods.filter(food => {
    // Ensure food object is valid and has required properties
    if (!food || !food.id || !food.name || food.name.trim() === '') {
      return false
    }

    const matchesCategory = !filters.category || food.category === filters.category
    const matchesPricing = !filters.pricing || food.pricing === filters.pricing
    const matchesProviderType = !filters.providerType || food.providerType === filters.providerType
    const matchesSearch = !filters.search ||
      food.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      food.description?.toLowerCase().includes(filters.search.toLowerCase())

    return matchesCategory && matchesPricing && matchesProviderType && matchesSearch
  })

  // Apply location-based filtering if enabled and location is available
  if (showNearbyOnly && receiverLocation) {
    filteredFoods = filterFoodsByDeliveryRange(filteredFoods, receiverLocation)
  }

  // Sort by distance if location is available
  if (receiverLocation) {
    filteredFoods = sortFoodsByDistance(filteredFoods, receiverLocation)
  }

  // Debug filtered foods
  console.log('AvailableFood - Filtered foods:', filteredFoods)
  console.log('AvailableFood - Filtered foods count:', filteredFoods.length)

  const handleForceReinitialize = () => {
    forceReinitializeSampleData()
    window.location.reload()
  }





  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAccept = (foodId) => {
    const food = availableFoods.find(f => f.id === foodId)
    if (food) {
      // Accept food directly with default values
      const acceptData = {
        servings: 1, // Default to 1 serving
        pickupTime: null, // No specific pickup time
        notes: '', // No additional notes
        urgency: 'normal' // Normal urgency
      }

      const success = acceptFood(foodId, user.id, user.phoneNumber, acceptData)
      if (success) {
        alert('Food accepted successfully! The provider will be notified.')
      } else {
        alert('Failed to accept food. Please try again.')
      }
    }
  }



  const handleFoodSelect = (food) => {
    // Handle food selection from map
    handleAccept(food.id)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const categories = [
    'Main Course', 'Snacks', 'Desserts', 'Beverages', 
    'Fruits', 'Vegetables', 'Bakery Items', 'Other'
  ]

  return (
    <div className="available-food-container">
      <div className="available-food-header">
        <div className="header-content">
          <h2>Available Food</h2>
          <p>Find and accept food from your community</p>
        </div>
        <div className="view-toggle">
          <button
            onClick={() => setViewMode('list')}
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
          >
            📋 List
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
          >
            🗺️ Map
          </button>
          <button
            className="view-btn"
            onClick={handleForceReinitialize}
            style={{ backgroundColor: '#ff6b6b', color: 'white' }}
          >
            🔄 Reset Data
          </button>
        </div>
      </div>

      <div className="filters-section">
        <div className="search-bar">
          <input
            type="text"
            name="search"
            placeholder="Search food items..."
            value={filters.search}
            onChange={handleFilterChange}
            className="search-input"
          />

          <div className="location-controls">
            {receiverLocation && (
              <label className="location-toggle">
                <input
                  type="checkbox"
                  checked={showNearbyOnly}
                  onChange={(e) => setShowNearbyOnly(e.target.checked)}
                />
                <span>📍 Show nearby only</span>
              </label>
            )}

            {locationLoading && (
              <span className="location-status">📍 Getting location...</span>
            )}

            {!receiverLocation && !locationLoading && (
              <span className="location-status">📍 Location not available</span>
            )}
          </div>
        </div>
        
        <div className="filters-row">
          <select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <select
            name="pricing"
            value={filters.pricing}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Pricing</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
          
          <select
            name="providerType"
            value={filters.providerType}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Providers</option>
            <option value="home">Home Cooks</option>
            <option value="hotel">Hotels/Restaurants</option>
          </select>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="map-view">
          <FoodMap
            foodItems={filteredFoods}
            onFoodSelect={handleFoodSelect}
            height="500px"
            showCurrentLocation={true}
          />
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No food items found</h3>
          <p>Try adjusting your filters or check back later for new items.</p>
        </div>
      ) : (
        <div className="food-grid">
          {filteredFoods
            .filter(food => food && food.id && food.name && food.name.trim() !== '')
            .map((food) => (
            <div key={food.id} className="food-card">
              <div className="food-card-header">
                <h3>{food.name}</h3>
                <div className="price-badge">
                  {food.pricing === 'free'
                    ? 'FREE'
                    : food.price
                      ? `₹${food.price}`
                      : 'NEGOTIABLE'
                  }
                </div>
              </div>
              
              <div className="food-card-content">
                <div className="food-tags">
                  <span className="category-tag">{food.category}</span>
                  <span className="provider-tag">
                    {food.providerType === 'home' ? '🏠 Home' : '🏨 Restaurant'}
                  </span>
                </div>
                
                {food.description && (
                  <p className="food-description">{food.description}</p>
                )}
                
                <div className="food-details">
                  <div className="detail-item">
                    <span className="detail-icon">🍽️</span>
                    <span>{food.quantity} servings</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-icon">⏰</span>
                    <span>{food.availableHours}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-icon">📍</span>
                    <span>
                      {food.location}
                      {receiverLocation && food.coordinates && (
                        <span className="distance-info">
                          {' • '}
                          {formatDistance(calculateDistance(
                            receiverLocation.latitude,
                            receiverLocation.longitude,
                            food.coordinates.latitude,
                            food.coordinates.longitude
                          ))}
                        </span>
                      )}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-icon">👤</span>
                    <span>{food.providerName}</span>
                  </div>
                </div>
                
                <div className="food-meta">
                  <p className="posted-date">
                    Posted: {formatDate(food.createdAt)}
                  </p>
                </div>
              </div>
              
              <div className="food-card-actions">
                <button
                  onClick={() => handleAccept(food.id)}
                  className="accept-btn"
                >
                  Accept
                </button>
              </div>
            </div>
          ))}
        </div>
      )}


    </div>
  )
}

export default AvailableFood
