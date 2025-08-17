import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './RequestedFood.css'

const RequestedFood = () => {
  const { user } = useAuth()
  const { getFoodRequests, makeAvailableForRequest, history } = useFood()
  const [loading, setLoading] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showMakeAvailableModal, setShowMakeAvailableModal] = useState(false)

  // Get food requests from context
  const foodRequests = getFoodRequests()

  // Debug logging
  console.log('RequestedFood - history:', history)
  console.log('RequestedFood - foodRequests:', foodRequests)

  const handleMakeAvailable = (request) => {
    setSelectedRequest(request)
    setShowMakeAvailableModal(true)
  }

  const handleMakeAvailableSubmit = async (availableData) => {
    if (!selectedRequest) return

    setLoading(true)
    try {
      // Create a new food item based on the request
      const foodData = {
        name: selectedRequest.foodType,
        description: `Available for: ${selectedRequest.requesterName}`,
        category: selectedRequest.category,
        quantity: selectedRequest.servings,
        availableHours: availableData.availableHours || '9:00 AM - 6:00 PM',
        location: availableData.location || 'Provider Location',
        coordinates: availableData.coordinates || null,
        providerType: availableData.providerType || 'home',
        pricing: selectedRequest.pricing === 'free' ? 'free' : availableData.pricing || 'free',
        price: availableData.price || 0,
        image: '',
        deliveryRadius: availableData.deliveryRadius || 5,
        canDeliver: availableData.canDeliver !== false
      }

      const result = makeAvailableForRequest(selectedRequest.id, foodData)

      if (result.success) {
        alert('Food made available successfully! The requester will be notified.')
        setShowMakeAvailableModal(false)
        setSelectedRequest(null)
      } else {
        alert('Failed to make food available. Please try again.')
      }
    } catch (error) {
      console.error('Error making food available:', error)
      alert('Failed to make food available. Please try again.')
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
      case 'urgent': return '#ff4757'
      case 'normal': return '#ffa502'
      case 'flexible': return '#2ed573'
      default: return '#ffa502'
    }
  }

  if (loading) {
    return (
      <div className="requested-food-container">
        <div className="loading-state">
          <div className="loading-spinner">🔄</div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="requested-food-container">
      <div className="requested-food-header">
        <h2>Food Requests</h2>
        <p>Requests from people in your area looking for food</p>
        {foodRequests.length > 0 && (
          <div className="requests-count">
            {foodRequests.length} active request{foodRequests.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {foodRequests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🙋</div>
          <h3>No food requests yet</h3>
          <p>When people in your area request food, you'll see their requests here and can choose to fulfill them.</p>
        </div>
      ) : (
        <div className="requests-grid">
          {foodRequests.map((request) => (
            <div key={request.id} className="request-card">
              <div className="request-card-header">
                <h3>{request.foodType}</h3>
                <div 
                  className="urgency-badge"
                  style={{ backgroundColor: getUrgencyColor(request.urgency) }}
                >
                  {request.urgency}
                </div>
              </div>
              
              <div className="request-card-content">
                <div className="request-info">
                  <p className="request-category">{request.category}</p>
                  
                  <div className="request-details">
                    <div className="detail-item">
                      <span className="detail-label">Servings:</span>
                      <span className="detail-value">{request.servings}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">Preferred Time:</span>
                      <span className="detail-value">{request.preferredTime || 'Flexible'}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">Max Distance:</span>
                      <span className="detail-value">{request.maxDistance} km</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-label">Pricing:</span>
                      <span className="detail-value">
                        {request.pricing === 'free' ? 'Free' : 
                         request.pricing === 'paid' ? 'Paid' : 'Any'}
                      </span>
                    </div>
                  </div>

                  {request.notes && (
                    <div className="request-notes">
                      <span className="notes-label">Notes:</span>
                      <p>{request.notes}</p>
                    </div>
                  )}
                  
                  <div className="requester-info">
                    <h4>Requested by:</h4>
                    <div className="contact-info">
                      <span className="contact-name">{request.requesterName}</span>
                      <span className="contact-phone">📞 {request.requesterPhone}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="request-card-footer">
                <div className="request-date">
                  Requested: {formatDate(request.requestedAt)}
                </div>
                <button
                  onClick={() => handleMakeAvailable(request)}
                  className="make-available-btn"
                  disabled={loading}
                >
                  Make Available
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Make Available Modal */}
      {showMakeAvailableModal && selectedRequest && (
        <MakeAvailableModal
          request={selectedRequest}
          onSubmit={handleMakeAvailableSubmit}
          onCancel={() => {
            setShowMakeAvailableModal(false)
            setSelectedRequest(null)
          }}
          loading={loading}
        />
      )}
    </div>
  )
}

// Modal component for making food available
const MakeAvailableModal = ({ request, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    availableHours: '9:00 AM - 6:00 PM',
    location: '',
    providerType: 'home',
    pricing: request.pricing === 'paid' ? 'paid' : 'free',
    price: '',
    deliveryRadius: 5,
    canDeliver: true
  })

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Make Food Available</h3>
          <button onClick={onCancel} className="modal-close">×</button>
        </div>
        
        <div className="modal-body">
          <div className="request-summary">
            <h4>Request Details:</h4>
            <p><strong>{request.foodType}</strong> - {request.servings} servings</p>
            <p>Requested by: {request.requesterName}</p>
          </div>
          
          <form onSubmit={handleSubmit} className="make-available-form">
            <div className="form-group">
              <label>Available Hours *</label>
              <input
                type="text"
                name="availableHours"
                value={formData.availableHours}
                onChange={handleInputChange}
                placeholder="e.g., 9:00 AM - 6:00 PM"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Your location"
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Provider Type</label>
                <select
                  name="providerType"
                  value={formData.providerType}
                  onChange={handleInputChange}
                >
                  <option value="home">Home Cook</option>
                  <option value="hotel">Hotel/Restaurant</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Delivery Radius (km)</label>
                <input
                  type="number"
                  name="deliveryRadius"
                  value={formData.deliveryRadius}
                  onChange={handleInputChange}
                  min="1"
                  max="50"
                />
              </div>
            </div>
            
            {formData.pricing === 'paid' && (
              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
            )}
            
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="canDeliver"
                  checked={formData.canDeliver}
                  onChange={handleInputChange}
                />
                I can deliver this food
              </label>
            </div>
            
            <div className="modal-actions">
              <button type="button" onClick={onCancel} className="cancel-btn">
                Cancel
              </button>
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Making Available...' : 'Make Available'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RequestedFood
