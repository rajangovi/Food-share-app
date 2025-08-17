import React, { useState, useEffect } from 'react'
import MapboxMap from './MapboxMap'
import MapErrorBoundary from './MapErrorBoundary'
import mapboxService from '../../services/mapboxService'
import './LocationPicker.css'

const LocationPicker = ({ 
  onLocationSelect, 
  initialLocation = null,
  showCurrentLocation = true,
  height = '300px',
  className = ''
}) => {
  const [selectedLocation, setSelectedLocation] = useState(initialLocation)
  const [currentLocation, setCurrentLocation] = useState(null)
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Get current location on component mount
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
      setAddress(location.fullAddress)

      if (!selectedLocation) {
        setSelectedLocation({
          lat: location.coordinates.latitude,
          lng: location.coordinates.longitude
        })
        onLocationSelect && onLocationSelect({
          lat: location.coordinates.latitude,
          lng: location.coordinates.longitude,
          address: location.fullAddress
        })
      }
    } catch (err) {
      setError('Unable to get current location: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLocationSelect = async (location) => {
    setSelectedLocation(location)
    setLoading(true)
    setError(null)

    try {
      // Get address for selected location
      const addressData = await mapboxService.getAddressFromCoordinates(
        location.lat,
        location.lng
      )
      setAddress(addressData.fullAddress)

      onLocationSelect && onLocationSelect({
        ...location,
        address: addressData.fullAddress,
        addressData: addressData
      })
    } catch (err) {
      setError('Unable to get address for selected location')
      onLocationSelect && onLocationSelect({
        ...location,
        address: `Location: ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddressSearch = async (searchAddress) => {
    if (!searchAddress.trim()) return

    setLoading(true)
    setError(null)

    try {
      const coordinates = await mapboxService.getCoordinatesFromAddress(searchAddress)
      const location = {
        lat: coordinates.latitude,
        lng: coordinates.longitude
      }

      setSelectedLocation(location)
      setAddress(coordinates.formattedAddress)

      onLocationSelect && onLocationSelect({
        ...location,
        address: coordinates.formattedAddress
      })
    } catch (err) {
      setError('Unable to find location: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const markers = []
  
  // Add selected location marker
  if (selectedLocation) {
    markers.push({
      lat: selectedLocation.lat,
      lng: selectedLocation.lng,
      title: 'Selected Location',
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#28a745"/>
            <circle cx="12" cy="9" r="2.5" fill="white"/>
          </svg>
        `),
        scaledSize: { width: 32, height: 32 },
        anchor: { x: 16, y: 32 }
      }
    })
  }

  return (
    <div className={`location-picker ${className}`}>
      <div className="location-picker-header">
        <h3>📍 Select Location</h3>
        <div className="location-actions">
          <button 
            onClick={getCurrentLocation}
            disabled={loading}
            className="current-location-btn"
            title="Get current location"
          >
            {loading ? '⏳' : '📍'} Current Location
          </button>
        </div>
      </div>

      <div className="address-search">
        <input
          type="text"
          placeholder="Search for an address..."
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleAddressSearch(address)
            }
          }}
          className="address-input"
        />
        <button 
          onClick={() => handleAddressSearch(address)}
          disabled={loading || !address.trim()}
          className="search-btn"
        >
          🔍
        </button>
      </div>

      {error && (
        <div className="location-error">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      <div className="map-container">
        <MapErrorBoundary height={height}>
          <MapboxMap
            center={selectedLocation || currentLocation || { lat: 28.6139, lng: 77.2090 }}
            zoom={15}
            markers={markers}
            onLocationSelect={handleLocationSelect}
            height={height}
            allowLocationSelection={true}
            showCurrentLocation={showCurrentLocation}
          />
        </MapErrorBoundary>
      </div>

      {selectedLocation && (
        <div className="selected-location-info">
          <div className="location-details">
            <h4>Selected Location:</h4>
            <p className="address">{address || 'Getting address...'}</p>
            <p className="coordinates">
              📍 {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default LocationPicker
