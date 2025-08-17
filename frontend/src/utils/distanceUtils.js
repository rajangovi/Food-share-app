// Distance calculation utilities for FoodShare

/**
 * Calculate the distance between two coordinates using the Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lon1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lon2 - Longitude of second point
 * @returns {number} Distance in kilometers
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  // Convert latitude and longitude from degrees to radians
  const toRadians = (degrees) => degrees * (Math.PI / 180)
  
  const R = 6371 // Earth's radius in kilometers
  
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  
  const distance = R * c // Distance in kilometers
  
  return Math.round(distance * 100) / 100 // Round to 2 decimal places
}

/**
 * Check if a receiver is within the provider's delivery radius
 * @param {Object} providerCoords - Provider's coordinates {latitude, longitude}
 * @param {Object} receiverCoords - Receiver's coordinates {latitude, longitude}
 * @param {number} deliveryRadius - Provider's delivery radius in km
 * @returns {boolean} True if receiver is within delivery range
 */
export function isWithinDeliveryRange(providerCoords, receiverCoords, deliveryRadius) {
  if (!providerCoords || !receiverCoords || !deliveryRadius) {
    return false
  }
  
  const distance = calculateDistance(
    providerCoords.latitude,
    providerCoords.longitude,
    receiverCoords.latitude,
    receiverCoords.longitude
  )
  
  return distance <= deliveryRadius
}

/**
 * Filter food items based on receiver's location and provider's delivery radius
 * @param {Array} foodItems - Array of food items
 * @param {Object} receiverCoords - Receiver's coordinates {latitude, longitude}
 * @returns {Array} Filtered food items within delivery range
 */
export function filterFoodsByDeliveryRange(foodItems, receiverCoords) {
  if (!receiverCoords) {
    // If receiver location is not available, return all items
    return foodItems
  }
  
  return foodItems.filter(food => {
    // If provider doesn't offer delivery, don't show the item
    if (!food.canDeliver) {
      return false
    }
    
    // If food item doesn't have coordinates, include it (fallback)
    if (!food.coordinates) {
      return true
    }
    
    // Check if receiver is within delivery range
    return isWithinDeliveryRange(
      food.coordinates,
      receiverCoords,
      food.deliveryRadius || 1 // Default to 1km if not specified
    )
  })
}

/**
 * Sort food items by distance from receiver (closest first)
 * @param {Array} foodItems - Array of food items
 * @param {Object} receiverCoords - Receiver's coordinates {latitude, longitude}
 * @returns {Array} Food items sorted by distance
 */
export function sortFoodsByDistance(foodItems, receiverCoords) {
  if (!receiverCoords) {
    return foodItems
  }
  
  return [...foodItems].sort((a, b) => {
    // Items without coordinates go to the end
    if (!a.coordinates && !b.coordinates) return 0
    if (!a.coordinates) return 1
    if (!b.coordinates) return -1
    
    const distanceA = calculateDistance(
      receiverCoords.latitude,
      receiverCoords.longitude,
      a.coordinates.latitude,
      a.coordinates.longitude
    )
    
    const distanceB = calculateDistance(
      receiverCoords.latitude,
      receiverCoords.longitude,
      b.coordinates.latitude,
      b.coordinates.longitude
    )
    
    return distanceA - distanceB
  })
}

/**
 * Format distance for display
 * @param {number} distance - Distance in kilometers
 * @returns {string} Formatted distance string
 */
export function formatDistance(distance) {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m away`
  } else if (distance < 10) {
    return `${distance.toFixed(1)}km away`
  } else {
    return `${Math.round(distance)}km away`
  }
}

/**
 * Get delivery radius options for the form
 * @returns {Array} Array of delivery radius options
 */
export function getDeliveryRadiusOptions() {
  return [
    { value: 1, label: '1 km - Nearby area only', description: 'Walking distance' },
    { value: 2, label: '2 km - Local neighborhood', description: 'Short bike ride' },
    { value: 3, label: '3 km - Extended area', description: 'Moderate distance' },
    { value: 4, label: '4 km - Wider coverage', description: 'Longer bike ride' },
    { value: 5, label: '5 km - Maximum range', description: 'Vehicle recommended' }
  ]
}

export default {
  calculateDistance,
  isWithinDeliveryRange,
  filterFoodsByDeliveryRange,
  sortFoodsByDistance,
  formatDistance,
  getDeliveryRadiusOptions
}
