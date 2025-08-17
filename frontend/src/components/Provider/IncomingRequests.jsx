import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './IncomingRequests.css'

const IncomingRequests = () => {
  const { user } = useAuth()
  const {
    getFoodRequests,
    makeAvailableForRequest,
    getAvailableRequestsForProvider
  } = useFood()
  
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showFulfillModal, setShowFulfillModal] = useState(false)
  const [fulfillmentData, setFulfillmentData] = useState({
    name: '',
    description: '',
    quantity: '',
    availableHours: '',
    location: '',
    coordinates: null,
    pricing: 'free',
    price: '',
    category: '',
    preparationTime: '30', // minutes
    notes: ''
  })

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      setLoading(true)
      // Get available requests for this provider
      const providerId = user?.id || user?.userId
      const availableRequests = await getAvailableRequestsForProvider(providerId)

      setRequests(availableRequests)
    } catch (error) {
      console.error('Error loading requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptRequest = (request) => {
    setSelectedRequest(request)
    setFulfillmentData(prev => ({
      ...prev,
      name: request.foodType,
      category: request.category,
      quantity: request.servings.toString(),
      pricing: request.pricing === 'free' ? 'free' : 'paid'
    }))
    setShowFulfillModal(true)
  }

  const handleFulfillmentChange = (e) => {
    const { name, value } = e.target
    setFulfillmentData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmitFulfillment = async (e) => {
    e.preventDefault()
    
    if (!selectedRequest) return

    try {
      setLoading(true)

      // Create food item that fulfills the request
      const foodData = {
        ...fulfillmentData,
        quantity: parseInt(fulfillmentData.quantity),
        price: fulfillmentData.pricing === 'paid' ? parseFloat(fulfillmentData.price) || 0 : 0,
        // Use provider's location if not specified
        location: fulfillmentData.location || user?.location || 'Provider location',
        coordinates: fulfillmentData.coordinates || user?.coordinates
      }

      const result = await makeAvailableForRequest(selectedRequest.id, foodData)

      if (result.success) {
        alert('Food made available successfully! The requester will be notified.')
        setShowFulfillModal(false)
        setSelectedRequest(null)
        setFulfillmentData({
          name: '',
          description: '',
          quantity: '',
          availableHours: '',
          location: '',
          coordinates: null,
          pricing: 'free',
          price: '',
          category: '',
          preparationTime: '30',
          notes: ''
        })
        loadRequests() // Refresh the list
      } else {
        alert('Failed to make food available. Please try again.')
      }
    } catch (error) {
      console.error('Error fulfilling request:', error)
      alert('Failed to fulfill request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'urgent': return '#dc3545'
      case 'high': return '#fd7e14'
      case 'normal': return '#28a745'
      case 'low': return '#6c757d'
      default: return '#28a745'
    }
  }

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'urgent': return '🚨'
      case 'high': return '⚡'
      case 'normal': return '⏰'
      case 'low': return '🕐'
      default: return '⏰'
    }
  }

  if (loading && requests.length === 0) {
    return (
      <div className="incoming-requests-container">
        <div className="loading-state">
          <div className="loading-spinner">🔄</div>
          <p>Loading requests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="incoming-requests-container">
      <div className="incoming-requests-header">
        <h2>Incoming Food Requests</h2>
        <p>Help others by fulfilling their food requests</p>
        <button onClick={loadRequests} className="refresh-btn" disabled={loading}>
          {loading ? '🔄' : '🔄'} Refresh
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🙋</div>
          <h3>No pending requests</h3>
          <p>There are currently no food requests in your area. Check back later!</p>
        </div>
      ) : (
        <div className="requests-list">
          {requests.map((request) => (
            <div key={request.id} className="request-card">
              <div className="request-header">
                <div className="request-title">
                  <h3>{request.foodType}</h3>
                  <span className="category-badge">{request.category}</span>
                </div>
                <div 
                  className="urgency-badge"
                  style={{ backgroundColor: getUrgencyColor(request.urgency) }}
                >
                  <span className="urgency-icon">{getUrgencyIcon(request.urgency)}</span>
                  <span className="urgency-text">{request.urgency}</span>
                </div>
              </div>

              <div className="request-details">
                <div className="detail-item">
                  <span className="detail-label">👤 Requester:</span>
                  <span className="detail-value">{request.requesterName}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">🍽️ Servings:</span>
                  <span className="detail-value">{request.servings}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">⏰ Needed by:</span>
                  <span className="detail-value">{formatDate(request.preferredTime)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">📍 Location:</span>
                  <span className="detail-value">{request.location || 'Location not specified'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">💰 Pricing:</span>
                  <span className="detail-value">
                    {request.pricing === 'free' ? 'Free only' : 
                     request.pricing === 'paid' ? 'Willing to pay' : 'Any'}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">📏 Max distance:</span>
                  <span className="detail-value">{request.maxDistance} km</span>
                </div>
                {request.notes && (
                  <div className="detail-item notes">
                    <span className="detail-label">📝 Notes:</span>
                    <span className="detail-value">{request.notes}</span>
                  </div>
                )}
              </div>

              <div className="request-actions">
                <button
                  onClick={() => handleAcceptRequest(request)}
                  className="accept-btn"
                  disabled={loading}
                >
                  ✅ Accept & Fulfill Request
                </button>
              </div>

              <div className="request-footer">
                <span className="request-time">
                  Requested {formatDate(request.requestedAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fulfillment Modal */}
      {showFulfillModal && selectedRequest && (
        <div className="modal-overlay">
          <div className="fulfillment-modal">
            <div className="modal-header">
              <h2>Fulfill Request: {selectedRequest.foodType}</h2>
              <button 
                onClick={() => setShowFulfillModal(false)} 
                className="close-btn"
              >
                ×
              </button>
            </div>

            <div className="request-summary">
              <h3>Request Details:</h3>
              <p><strong>Requester:</strong> {selectedRequest.requesterName}</p>
              <p><strong>Servings needed:</strong> {selectedRequest.servings}</p>
              <p><strong>Needed by:</strong> {formatDate(selectedRequest.preferredTime)}</p>
            </div>

            <form onSubmit={handleSubmitFulfillment} className="fulfillment-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Food Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={fulfillmentData.name}
                    onChange={handleFulfillmentChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="quantity">Quantity (servings) *</label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    value={fulfillmentData.quantity}
                    onChange={handleFulfillmentChange}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={fulfillmentData.description}
                  onChange={handleFulfillmentChange}
                  placeholder="Describe the food you're offering..."
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="preparationTime">Preparation Time (minutes)</label>
                  <input
                    type="number"
                    id="preparationTime"
                    name="preparationTime"
                    value={fulfillmentData.preparationTime}
                    onChange={handleFulfillmentChange}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="availableHours">Available Hours</label>
                  <input
                    type="text"
                    id="availableHours"
                    name="availableHours"
                    value={fulfillmentData.availableHours}
                    onChange={handleFulfillmentChange}
                    placeholder="e.g., 6 PM - 8 PM"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowFulfillModal(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Creating...' : 'Make Food Available'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default IncomingRequests
