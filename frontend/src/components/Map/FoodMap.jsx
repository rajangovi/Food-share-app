import React, { useState, useEffect } from 'react'
import MapboxMap from './MapboxMap'
import MapErrorBoundary from './MapErrorBoundary'
import mapboxService from '../../services/mapboxService'
import './FoodMap.css'

const FoodMap = ({ 
  foodItems = [], 
  onFoodSelect = null,
  height = '400px',
  showCurrentLocation = true,
  className = ''
}) => {
  const [currentLocation, setCurrentLocation] = useState(null)
  const [selectedFood, setSelectedFood] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (showCurrentLocation) {
      getCurrentLocation()
    }
  }, [showCurrentLocation])

  const getCurrentLocation = async () => {
    setLoading(true)
    setError(null)

    try {
      const location = await mapboxService.getCurrentLocationWithAddress()
      setCurrentLocation({
        lat: location.coordinates.latitude,
        lng: location.coordinates.longitude
      })
    } catch (err) {
      setError('Unable to get current location')
      console.warn('Location error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Helper function to get marker color based on food type
  const getFoodMarkerColor = (food) => {
    if (food.pricing === 'free') return '#28a745' // Green for free
    if (food.providerType === 'hotel') return '#fd7e14' // Orange for restaurants
    return '#007bff' // Blue for home cooks
  }

  // Helper function to create popup content
  const createPopupContent = (food, distance) => {
    const priceText = food.pricing === 'free'
      ? 'Free'
      : food.price
        ? `₹${food.price}`
        : 'Price on request'

    return `
      <div class="food-popup">
        <h4>${food.name}</h4>
        <div class="food-details">
          <div class="food-detail">
            <span class="icon">📍</span>
            <span>${food.location}</span>
          </div>
          <div class="food-detail">
            <span class="icon">🍽️</span>
            <span>${food.quantity} servings</span>
          </div>
          <div class="food-detail">
            <span class="icon">⏰</span>
            <span>${food.availableHours}</span>
          </div>
          <div class="food-detail">
            <span class="icon">💰</span>
            <span>${priceText}</span>
          </div>
          <div class="food-detail">
            <span class="icon">${food.providerType === 'hotel' ? '🏪' : '🏠'}</span>
            <span>${food.providerType === 'hotel' ? 'Restaurant' : 'Home Cook'}</span>
          </div>
          ${distance ? `
            <div class="food-detail">
              <span class="icon">📏</span>
              <span>${distance} km away</span>
            </div>
          ` : ''}
        </div>
        ${food.description ? `<p>${food.description}</p>` : ''}
        <button
          class="action-button"
          onclick="window.selectFood && window.selectFood('${food.id}')"
        >
          Request Food
        </button>
      </div>
    `
  }

  // Convert food items to map markers
  const markers = foodItems
    .filter(food => food.coordinates && food.coordinates.latitude && food.coordinates.longitude)
    .map(food => {
      const distance = currentLocation
        ? mapboxService.calculateDistance(
            currentLocation.lat,
            currentLocation.lng,
            food.coordinates.latitude,
            food.coordinates.longitude
          ).toFixed(1)
        : null

      return {
        lat: food.coordinates.latitude,
        lng: food.coordinates.longitude,
        title: food.name,
        popup: createPopupContent(food, distance),
        color: getFoodMarkerColor(food),
        foodData: food
      }
    })

  // Set up global function for info window buttons
  useEffect(() => {
    window.selectFood = (foodId) => {
      const food = foodItems.find(f => f.id === foodId)
      if (food && onFoodSelect) {
        onFoodSelect(food)
      }
    }

    return () => {
      delete window.selectFood
    }
  }, [foodItems, onFoodSelect])

  const mapCenter = currentLocation ||
    (markers.length > 0 ? { lat: markers[0].lat, lng: markers[0].lng } : { lat: 28.6139, lng: 77.2090 })

  if (error && !currentLocation) {
    return (
      <div className={`food-map-error ${className}`} style={{ height }}>
        <div className="error-content">
          <div className="error-icon">🗺️</div>
          <h3>Location Required</h3>
          <p>{error}</p>
          <button onClick={getCurrentLocation} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`food-map ${className}`}>
      <div className="food-map-header">
        <h3>🗺️ Food Locations Near You</h3>
        <div className="map-stats">
          <span className="stat">
            📍 {markers.length} food item{markers.length !== 1 ? 's' : ''} available
          </span>
          {currentLocation && (
            <button
              onClick={getCurrentLocation}
              disabled={loading}
              className="refresh-location-btn"
              title="Refresh current location"
            >
              {loading ? '⏳' : '🔄'}
            </button>
          )}
        </div>
      </div>

      <div className="map-legend">
        <div className="legend-item">
          <div className="legend-marker free"></div>
          <span>Free Food</span>
        </div>
        <div className="legend-item">
          <div className="legend-marker paid"></div>
          <span>Home Cook</span>
        </div>
        <div className="legend-item">
          <div className="legend-marker restaurant"></div>
          <span>Restaurant</span>
        </div>
      </div>

      <MapErrorBoundary height={height}>
        <MapboxMap
          center={mapCenter}
          zoom={13}
          markers={markers}
          height={height}
          showCurrentLocation={showCurrentLocation}
          className="food-locations-map"
        />
      </MapErrorBoundary>

      {markers.length === 0 && (
        <div className="no-food-overlay">
          <div className="no-food-content">
            <span className="no-food-icon">🍽️</span>
            <p>No food items with location data available</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default FoodMap
