import React, { useEffect, useRef, useState } from 'react'
import './GoogleMap.css'

const GoogleMap = ({ 
  center = { lat: 28.6139, lng: 77.2090 }, // Default to Delhi
  zoom = 13,
  markers = [],
  onLocationSelect = null,
  height = '400px',
  width = '100%',
  showCurrentLocation = true,
  allowLocationSelection = false,
  className = ''
}) => {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState(null)
  const [currentLocation, setCurrentLocation] = useState(null)

  // Check if Google Maps API is available
  const isGoogleMapsAvailable = () => {
    return window.google && window.google.maps
  }

  // Load Google Maps API
  const loadGoogleMapsAPI = () => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    
    if (!apiKey || apiKey === 'your-google-maps-api-key-here') {
      setError('Google Maps API key not configured. Please add your API key to the .env file.')
      return
    }

    if (isGoogleMapsAvailable()) {
      setIsLoaded(true)
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
    script.async = true
    script.defer = true
    
    script.onload = () => {
      setIsLoaded(true)
    }
    
    script.onerror = () => {
      setError('Failed to load Google Maps API. Please check your API key and internet connection.')
    }

    document.head.appendChild(script)
  }

  // Initialize map
  const initializeMap = () => {
    if (!isGoogleMapsAvailable() || !mapRef.current) return

    const mapOptions = {
      center: center,
      zoom: zoom,
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
      zoomControl: true,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'on' }]
        }
      ]
    }

    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, mapOptions)

    // Add click listener for location selection
    if (allowLocationSelection && onLocationSelect) {
      mapInstanceRef.current.addListener('click', (event) => {
        const lat = event.latLng.lat()
        const lng = event.latLng.lng()
        onLocationSelect({ lat, lng })
      })
    }

    // Get current location if enabled
    if (showCurrentLocation) {
      getCurrentLocation()
    }

    // Add markers
    addMarkers()
  }

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
          setCurrentLocation(pos)
          
          // Add current location marker
          new window.google.maps.Marker({
            position: pos,
            map: mapInstanceRef.current,
            title: 'Your Current Location',
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="8" fill="#4285F4" stroke="#ffffff" stroke-width="2"/>
                  <circle cx="12" cy="12" r="3" fill="#ffffff"/>
                </svg>
              `),
              scaledSize: new window.google.maps.Size(24, 24),
              anchor: new window.google.maps.Point(12, 12)
            }
          })
        },
        () => {
          console.warn('Geolocation permission denied or unavailable')
        }
      )
    }
  }

  // Add markers to map
  const addMarkers = () => {
    if (!mapInstanceRef.current) return

    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null))
    markersRef.current = []

    // Add new markers
    markers.forEach((markerData, index) => {
      const marker = new window.google.maps.Marker({
        position: { lat: markerData.lat, lng: markerData.lng },
        map: mapInstanceRef.current,
        title: markerData.title || `Location ${index + 1}`,
        icon: markerData.icon || {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#FF6B6B"/>
              <circle cx="12" cy="9" r="2.5" fill="white"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(32, 32),
          anchor: new window.google.maps.Point(16, 32)
        }
      })

      // Add info window if content provided
      if (markerData.infoWindow) {
        const infoWindow = new window.google.maps.InfoWindow({
          content: markerData.infoWindow
        })

        marker.addListener('click', () => {
          infoWindow.open(mapInstanceRef.current, marker)
        })
      }

      markersRef.current.push(marker)
    })
  }

  // Update map when props change
  useEffect(() => {
    if (isLoaded && mapInstanceRef.current) {
      addMarkers()
    }
  }, [markers, isLoaded])

  useEffect(() => {
    if (isLoaded && mapInstanceRef.current) {
      mapInstanceRef.current.setCenter(center)
      mapInstanceRef.current.setZoom(zoom)
    }
  }, [center, zoom, isLoaded])

  useEffect(() => {
    loadGoogleMapsAPI()
  }, [])

  useEffect(() => {
    if (isLoaded) {
      initializeMap()
    }
  }, [isLoaded])

  if (error) {
    return (
      <div className={`google-map-error ${className}`} style={{ height, width }}>
        <div className="error-content">
          <div className="error-icon">🗺️</div>
          <h3>Map Unavailable</h3>
          <p>{error}</p>
          <div className="error-instructions">
            <h4>To enable Google Maps:</h4>
            <ol>
              <li>Get an API key from <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener noreferrer">Google Cloud Console</a></li>
              <li>Enable Maps JavaScript API, Geocoding API, and Places API</li>
              <li>Add your API key to the .env file as VITE_GOOGLE_MAPS_API_KEY</li>
            </ol>
          </div>
        </div>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className={`google-map-loading ${className}`} style={{ height, width }}>
        <div className="loading-content">
          <div className="loading-spinner">🗺️</div>
          <p>Loading Google Maps...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`google-map-container ${className}`} style={{ height, width }}>
      <div ref={mapRef} className="google-map" style={{ height: '100%', width: '100%' }} />
      {allowLocationSelection && (
        <div className="map-instructions">
          <p>📍 Click on the map to select a location</p>
        </div>
      )}
    </div>
  )
}

export default GoogleMap
