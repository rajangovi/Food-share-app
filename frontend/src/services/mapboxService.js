// Mapbox Service for FoodShare
class MapboxService {
  constructor() {
    this.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN
    this.isGeolocationEnabled = import.meta.env.VITE_ENABLE_GEOLOCATION === 'true'
    this.baseUrl = 'https://api.mapbox.com'
  }

  // Check if Mapbox access token is configured
  isMapboxConfigured() {
    return this.accessToken && this.accessToken !== 'your-mapbox-access-token-here'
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

  // Get address from coordinates using Mapbox Geocoding API
  async getAddressFromCoordinates(latitude, longitude) {
    if (!this.isMapboxConfigured()) {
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
      const url = `${this.baseUrl}/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${this.accessToken}&types=address,poi,place`
      console.log('Mapbox reverse geocoding request:', url.replace(this.accessToken, 'TOKEN_HIDDEN'))

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('Mapbox reverse geocoding response:', data)

      if (!data.features || data.features.length === 0) {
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

      const feature = data.features[0]
      const context = feature.context || []
      
      // Extract useful address components from Mapbox response
      let area = ''
      let city = ''
      let state = ''
      let pincode = ''

      // Parse context for address components
      context.forEach(item => {
        if (item.id.startsWith('neighborhood') || item.id.startsWith('locality')) {
          area = item.text
        } else if (item.id.startsWith('place')) {
          city = item.text
        } else if (item.id.startsWith('region')) {
          state = item.short_code || item.text
        } else if (item.id.startsWith('postcode')) {
          pincode = item.text
        }
      })

      // If no area found, try to use the place name
      if (!area && feature.text) {
        area = feature.text
      }

      return {
        fullAddress: feature.place_name,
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
      throw new Error(`Mapbox reverse geocoding failed: ${error.message}`)
    }
  }

  // Get coordinates from address using Mapbox Geocoding API
  async getCoordinatesFromAddress(address) {
    if (!this.isMapboxConfigured()) {
      throw new Error('Mapbox access token not configured')
    }

    try {
      const url = `${this.baseUrl}/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${this.accessToken}&limit=1`
      const response = await fetch(url)
      const data = await response.json()

      if (!data.features || data.features.length === 0) {
        throw new Error('No results found for the given address')
      }

      const feature = data.features[0]
      const [longitude, latitude] = feature.center

      return {
        latitude: latitude,
        longitude: longitude,
        formattedAddress: feature.place_name
      }
    } catch (error) {
      throw new Error(`Mapbox geocoding failed: ${error.message}`)
    }
  }

  // Search for places using Mapbox Search API
  async searchPlaces(query, location = null) {
    if (!this.isMapboxConfigured()) {
      throw new Error('Mapbox access token not configured')
    }

    try {
      let url = `${this.baseUrl}/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${this.accessToken}&limit=5`
      
      if (location) {
        url += `&proximity=${location.longitude},${location.latitude}`
      }

      const response = await fetch(url)
      const data = await response.json()

      if (!data.features) {
        throw new Error('Invalid response from Mapbox API')
      }

      return data.features.map(feature => {
        const [longitude, latitude] = feature.center
        return {
          id: feature.id,
          name: feature.text,
          address: feature.place_name,
          coordinates: {
            latitude: latitude,
            longitude: longitude
          },
          category: feature.properties?.category || 'place'
        }
      })
    } catch (error) {
      throw new Error(`Mapbox places search failed: ${error.message}`)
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
const mapboxService = new MapboxService()

export default mapboxService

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
  isMapboxConfigured,
  getNearbyFoodLocations
} = mapboxService
