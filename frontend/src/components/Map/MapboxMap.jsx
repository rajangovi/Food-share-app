import React, { useRef, useEffect, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import './MapboxMap.css'

const MapboxMap = ({
  center = { lng: 77.2090, lat: 28.6139 }, // Default to Delhi
  zoom = 13,
  markers = [],
  onLocationSelect = null,
  height = '400px',
  width = '100%',
  showCurrentLocation = true,
  allowLocationSelection = false,
  className = ''
}) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markersRef = useRef([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState(null)
  const [currentLocation, setCurrentLocation] = useState(null)
  const [isInitializing, setIsInitializing] = useState(true)

  // Initialize map
  useEffect(() => {
    const accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

    if (!accessToken || accessToken === 'your-mapbox-access-token-here') {
      setError('Mapbox access token not configured. Please add your access token to the .env file.')
      setIsInitializing(false)
      return
    }

    if (map.current) return // Initialize map only once
    if (!mapContainer.current) {
      // Container not ready yet, try again in next render
      setTimeout(() => setIsInitializing(prev => !prev), 100)
      return
    }

    mapboxgl.accessToken = accessToken

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [center.lng, center.lat],
        zoom: zoom,
        attributionControl: true
      })
    } catch (error) {
      console.error('Failed to initialize Mapbox map:', error)
      setError('Failed to initialize map. Please check your access token.')
      setIsInitializing(false)
      return
    }

    setIsInitializing(false)

    map.current.on('load', () => {
      setIsLoaded(true)

      // Add click listener for location selection
      if (allowLocationSelection && onLocationSelect) {
        map.current.on('click', (e) => {
          const { lng, lat } = e.lngLat
          onLocationSelect({ lng, lat })
        })
      }

      // Get current location if enabled
      if (showCurrentLocation) {
        getCurrentLocation()
      }
    })

    map.current.on('error', (e) => {
      console.error('Mapbox error:', e)
      setError('Failed to load Mapbox map. Please check your access token and internet connection.')
    })

    // Cleanup function
    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [allowLocationSelection, onLocationSelect, showCurrentLocation, isInitializing])

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lng: position.coords.longitude,
            lat: position.coords.latitude
          }
          setCurrentLocation(pos)
          
          // Add current location marker
          const currentLocationMarker = new mapboxgl.Marker({
            color: '#4285F4',
            scale: 0.8
          })
            .setLngLat([pos.lng, pos.lat])
            .setPopup(new mapboxgl.Popup().setHTML('<div><strong>Your Current Location</strong></div>'))
            .addTo(map.current)

          markersRef.current.push(currentLocationMarker)
        },
        () => {
          console.warn('Geolocation permission denied or unavailable')
        }
      )
    }
  }

  // Update markers when props change
  useEffect(() => {
    if (!map.current || !isLoaded) return

    // Clear existing markers (except current location)
    markersRef.current.forEach(marker => {
      if (marker.getElement().style.backgroundColor !== 'rgb(66, 133, 244)') {
        marker.remove()
      }
    })
    markersRef.current = markersRef.current.filter(marker => 
      marker.getElement().style.backgroundColor === 'rgb(66, 133, 244)'
    )

    // Add new markers
    markers.forEach((markerData) => {
      const markerElement = document.createElement('div')
      markerElement.className = 'custom-marker'
      markerElement.style.backgroundImage = `url("data:image/svg+xml;charset=UTF-8,${encodeURIComponent(getMarkerSVG(markerData))}")`
      markerElement.style.width = '32px'
      markerElement.style.height = '32px'
      markerElement.style.backgroundSize = 'cover'
      markerElement.style.cursor = 'pointer'

      const marker = new mapboxgl.Marker(markerElement)
        .setLngLat([markerData.lng, markerData.lat])
        .addTo(map.current)

      // Add popup if content provided
      if (markerData.popup) {
        const popup = new mapboxgl.Popup({ offset: 25 })
          .setHTML(markerData.popup)
        marker.setPopup(popup)
      }

      markersRef.current.push(marker)
    })
  }, [markers, isLoaded])

  // Update map center and zoom when props change
  useEffect(() => {
    if (map.current && isLoaded) {
      map.current.setCenter([center.lng, center.lat])
      map.current.setZoom(zoom)
    }
  }, [center, zoom, isLoaded])

  const getMarkerSVG = (markerData) => {
    const color = markerData.color || '#FF6B6B'
    return `
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="${color}" stroke="#ffffff" stroke-width="1"/>
        <circle cx="12" cy="9" r="2.5" fill="white"/>
      </svg>
    `
  }

  if (error) {
    return (
      <div className={`mapbox-map-error ${className}`} style={{ height, width }}>
        <div className="error-content">
          <div className="error-icon">🗺️</div>
          <h3>Map Unavailable</h3>
          <p>{error}</p>
          <div className="error-instructions">
            <h4>To enable Mapbox:</h4>
            <ol>
              <li>Get an access token from <a href="https://account.mapbox.com/access-tokens/" target="_blank" rel="noopener noreferrer">Mapbox Account</a></li>
              <li>Add your access token to the .env file as VITE_MAPBOX_ACCESS_TOKEN</li>
              <li>Restart the development server</li>
            </ol>
          </div>
        </div>
      </div>
    )
  }

  if (isInitializing || (!isLoaded && !error)) {
    return (
      <div className={`mapbox-map-loading ${className}`} style={{ height, width }}>
        <div className="loading-content">
          <div className="loading-spinner">🗺️</div>
          <p>Loading Mapbox...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`mapbox-map-container ${className}`} style={{ height, width }}>
      <div ref={mapContainer} className="mapbox-map" style={{ height: '100%', width: '100%' }} />
      {allowLocationSelection && (
        <div className="map-instructions">
          <p>📍 Click on the map to select a location</p>
        </div>
      )}
    </div>
  )
}

export default MapboxMap
