// Location Service for FoodShare
class LocationService {
  constructor() {
    this.googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    this.isGeolocationEnabled = import.meta.env.VITE_ENABLE_GEOLOCATION === 'true'
  }

  // Get current position using browser geolocation
  async getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!this.isGeolocationEnabled) {
        reject(new Error('Geolocation is disabled'))
        return
      }

      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'))
        return
      }

      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          })
        },
        (error) => {
          let errorMessage = 'Unknown location error'
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied by user'
              break
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable'
              break
            case error.TIMEOUT:
              errorMessage = 'Location request timed out'
              break
          }
          reject(new Error(errorMessage))
        },
        options
      )
    })
  }

  // Search for places using Google Places API
  async searchPlaces(query, location = null) {
    if (!this.googleMapsApiKey || this.googleMapsApiKey === 'your-google-maps-api-key-here') {
      throw new Error('Google Maps API key not configured')
    }

    try {
      let url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${this.googleMapsApiKey}`

      if (location) {
        url += `&location=${location.latitude},${location.longitude}&radius=5000`
      }

      const response = await fetch(url)
      const data = await response.json()

      if (data.status !== 'OK') {
        throw new Error(`Places API error: ${data.status}`)
      }

      return data.results.map(place => ({
        placeId: place.place_id,
        name: place.name,
        address: place.formatted_address,
        coordinates: {
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng
        },
        rating: place.rating,
        types: place.types
      }))
    } catch (error) {
      throw new Error(`Places search failed: ${error.message}`)
    }
  }

  // Get address from coordinates using Google Maps Geocoding API
  async getAddressFromCoordinates(latitude, longitude) {
    if (!this.googleMapsApiKey || this.googleMapsApiKey === 'your-google-maps-api-key-here') {
      // Fallback: return coordinates as location with better formatting
      return {
        fullAddress: `📍 Current Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
        area: 'Current Location',
        city: 'Detected via GPS',
        state: '',
        pincode: '',
        coordinates: {
          latitude: latitude,
          longitude: longitude
        }
      }
    }

    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${this.googleMapsApiKey}`
      console.log('Geocoding request URL:', url.replace(this.googleMapsApiKey, 'API_KEY_HIDDEN'))

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('Geocoding API response:', data)

      if (data.status !== 'OK') {
        console.error('Geocoding API error:', data.status, data.error_message)
        throw new Error(`Geocoding API error: ${data.status}`)
      }

      if (!data.results || data.results.length === 0) {
        // Return basic coordinates info if no address found
        return {
          fullAddress: `Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          area: '',
          city: '',
          state: '',
          pincode: '',
          coordinates: {
            latitude: latitude,
            longitude: longitude
          }
        }
      }

      const result = data.results[0]
      
      // Extract useful address components
      const addressComponents = result.address_components
      let area = ''
      let city = ''
      let state = ''
      let pincode = ''

      addressComponents.forEach(component => {
        const types = component.types
        if (types.includes('sublocality') || types.includes('neighborhood')) {
          area = component.long_name
        } else if (types.includes('locality')) {
          city = component.long_name
        } else if (types.includes('administrative_area_level_1')) {
          state = component.short_name
        } else if (types.includes('postal_code')) {
          pincode = component.long_name
        }
      })

      return {
        fullAddress: result.formatted_address,
        area: area,
        city: city,
        state: state,
        pincode: pincode,
        coordinates: {
          latitude: latitude,
          longitude: longitude
        }
      }
    } catch (error) {
      throw new Error(`Geocoding failed: ${error.message}`)
    }
  }

  // Get current location with address
  async getCurrentLocationWithAddress() {
    try {
      const position = await this.getCurrentPosition()

      // Try to get address, but don't fail if it doesn't work
      let address
      try {
        address = await this.getAddressFromCoordinates(
          position.latitude,
          position.longitude
        )
      } catch (addressError) {
        console.warn('Address lookup failed, using coordinates:', addressError)
        // Fallback to coordinates with better formatting
        address = {
          fullAddress: `📍 Current Location (${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)})`,
          area: 'Current Location',
          city: 'Detected via GPS',
          state: '',
          pincode: '',
          coordinates: {
            latitude: position.latitude,
            longitude: position.longitude
          }
        }
      }

      return {
        ...address,
        coordinates: {
          latitude: position.latitude,
          longitude: position.longitude
        },
        accuracy: position.accuracy,
        timestamp: position.timestamp
      }
    } catch (error) {
      throw error
    }
  }

  // Format address for display
  formatAddressForDisplay(addressData) {
    if (!addressData) return ''
    
    const parts = []
    if (addressData.area) parts.push(addressData.area)
    if (addressData.city) parts.push(addressData.city)
    if (addressData.state) parts.push(addressData.state)
    if (addressData.pincode) parts.push(addressData.pincode)
    
    return parts.join(', ')
  }

  // Check if geolocation is supported and enabled
  isGeolocationSupported() {
    return this.isGeolocationEnabled && 'geolocation' in navigator
  }

  // Request location permission
  async requestLocationPermission() {
    if (!this.isGeolocationSupported()) {
      throw new Error('Geolocation is not supported or enabled')
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' })
      return permission.state
    } catch (error) {
      // Fallback: try to get location directly
      try {
        await this.getCurrentPosition()
        return 'granted'
      } catch (locationError) {
        return 'denied'
      }
    }
  }

  // Calculate distance between two coordinates (in kilometers)
  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371 // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1)
    const dLng = this.toRadians(lng2 - lng1)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  // Convert degrees to radians
  toRadians(degrees) {
    return degrees * (Math.PI / 180)
  }

  // Get coordinates from address using Google Geocoding API
  async getCoordinatesFromAddress(address) {
    if (!this.googleMapsApiKey || this.googleMapsApiKey === 'your-google-maps-api-key-here') {
      throw new Error('Google Maps API key not configured')
    }

    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${this.googleMapsApiKey}`
      const response = await fetch(url)
      const data = await response.json()

      if (data.status !== 'OK') {
        throw new Error(`Geocoding API error: ${data.status}`)
      }

      if (!data.results || data.results.length === 0) {
        throw new Error('No results found for the given address')
      }

      const result = data.results[0]
      return {
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        formattedAddress: result.formatted_address
      }
    } catch (error) {
      throw new Error(`Address geocoding failed: ${error.message}`)
    }
  }

  // Check if Google Maps API is available
  isGoogleMapsApiConfigured() {
    return this.googleMapsApiKey && this.googleMapsApiKey !== 'your-google-maps-api-key-here'
  }

  // Get nearby food locations (mock implementation for demo)
  async getNearbyFoodLocations(latitude, longitude, radius = 5) {
    // This would typically query your backend API
    // For now, return mock data for demonstration
    return [
      {
        id: 1,
        name: 'Home Kitchen - Rajesh',
        description: 'Fresh homemade dal and rice',
        coordinates: {
          latitude: latitude + 0.01,
          longitude: longitude + 0.01
        },
        distance: this.calculateDistance(latitude, longitude, latitude + 0.01, longitude + 0.01),
        type: 'home',
        available: true
      },
      {
        id: 2,
        name: 'Sharma Restaurant',
        description: 'Leftover dinner items',
        coordinates: {
          latitude: latitude - 0.005,
          longitude: longitude + 0.008
        },
        distance: this.calculateDistance(latitude, longitude, latitude - 0.005, longitude + 0.008),
        type: 'restaurant',
        available: true
      }
    ]
  }
}

// Create singleton instance
const locationService = new LocationService()

export default locationService

// Export individual methods for convenience
export const {
  getCurrentPosition,
  getAddressFromCoordinates,
  getCurrentLocationWithAddress,
  formatAddressForDisplay,
  isGeolocationSupported,
  requestLocationPermission,
  searchPlaces,
  calculateDistance,
  getCoordinatesFromAddress,
  isGoogleMapsApiConfigured,
  getNearbyFoodLocations
} = locationService
