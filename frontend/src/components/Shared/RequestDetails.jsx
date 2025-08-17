import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import RequestStatusTracker from './RequestStatusTracker'
import './RequestDetails.css'

const RequestDetails = ({ request, onClose }) => {
  const { user } = useAuth()
  const { foods, updateFood, cancelRequest } = useFood()
  const [loading, setLoading] = useState(false)

  // Find the food item that fulfills this request
  const relatedFood = foods.find(food => food.requestId === request.id)

  const handleStatusUpdate = async (foodId, newStatus) => {
    try {
      setLoading(true)
      
      const additionalData = {}
      const currentTime = new Date().toISOString()
      
      switch (newStatus) {
        case 'Accepted':
          additionalData.acceptedAt = currentTime
          break
        case 'Picked':
          additionalData.pickedAt = currentTime
          break
        case 'Delivered':
          additionalData.deliveredAt = currentTime
          break
      }

      const result = await updateFood(foodId, { 
        status: newStatus,
        updatedAt: currentTime,
        ...additionalData
      })

      if (result.success) {
        // Show success message
        alert(`Status updated to ${newStatus} successfully!`)
      } else {
        alert('Failed to update status. Please try again.')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Failed to update status. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelRequest = async () => {
    if (!window.confirm('Are you sure you want to cancel this request?')) {
      return
    }

    try {
      setLoading(true)
      const reason = prompt('Please provide a reason for cancellation (optional):') || 'No reason provided'
      
      const result = await cancelRequest(request.id, reason)
      
      if (result.success) {
        alert('Request cancelled successfully.')
        onClose?.()
      } else {
        alert('Failed to cancel request. Please try again.')
      }
    } catch (error) {
      console.error('Error cancelling request:', error)
      alert('Failed to cancel request. Please try again.')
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

  const canCancelRequest = () => {
    const isRequester = request.requesterId === (user?.id || user?.userId)
    const isNotFulfilled = request.status === 'Requested'
    return isRequester && isNotFulfilled
  }

  return (
    <div className="request-details-container">
      <div className="request-details-header">
        <div className="header-content">
          <h2>{request.foodType}</h2>
          <div className="header-badges">
            <span className="category-badge">{request.category}</span>
            <span 
              className="urgency-badge"
              style={{ backgroundColor: getUrgencyColor(request.urgency) }}
            >
              {request.urgency}
            </span>
          </div>
        </div>
        <button onClick={onClose} className="close-btn">×</button>
      </div>

      <div className="request-details-content">
        <div className="main-info">
          <div className="info-section">
            <h3>Request Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="label">👤 Requester:</span>
                <span className="value">{request.requesterName}</span>
              </div>
              <div className="info-item">
                <span className="label">📞 Phone:</span>
                <span className="value">{request.requesterPhone}</span>
              </div>
              <div className="info-item">
                <span className="label">🍽️ Servings needed:</span>
                <span className="value">{request.servings}</span>
              </div>
              <div className="info-item">
                <span className="label">⏰ Needed by:</span>
                <span className="value">{formatDate(request.preferredTime)}</span>
              </div>
              <div className="info-item">
                <span className="label">📍 Location:</span>
                <span className="value">{request.location || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="label">📏 Max distance:</span>
                <span className="value">{request.maxDistance} km</span>
              </div>
              <div className="info-item">
                <span className="label">💰 Pricing preference:</span>
                <span className="value">
                  {request.pricing === 'free' ? 'Free only' : 
                   request.pricing === 'paid' ? 'Willing to pay' : 'Any'}
                </span>
              </div>
              <div className="info-item">
                <span className="label">📅 Requested on:</span>
                <span className="value">{formatDate(request.requestedAt)}</span>
              </div>
            </div>
          </div>

          {relatedFood && (
            <div className="info-section">
              <h3>Fulfillment Details</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">🍽️ Food name:</span>
                  <span className="value">{relatedFood.name}</span>
                </div>
                <div className="info-item">
                  <span className="label">👨‍🍳 Provider:</span>
                  <span className="value">{relatedFood.providerName}</span>
                </div>
                <div className="info-item">
                  <span className="label">📊 Quantity:</span>
                  <span className="value">{relatedFood.quantity} servings</span>
                </div>
                <div className="info-item">
                  <span className="label">💰 Price:</span>
                  <span className="value">
                    {relatedFood.pricing === 'free' ? 'Free' : `₹${relatedFood.price}`}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">📍 Pickup location:</span>
                  <span className="value">{relatedFood.location}</span>
                </div>
                <div className="info-item">
                  <span className="label">🕐 Available hours:</span>
                  <span className="value">{relatedFood.availableHours || 'Not specified'}</span>
                </div>
                {relatedFood.description && (
                  <div className="info-item full-width">
                    <span className="label">📝 Description:</span>
                    <span className="value">{relatedFood.description}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {request.notes && (
            <div className="info-section">
              <h3>Special Notes</h3>
              <div className="notes-content">
                {request.notes}
              </div>
            </div>
          )}
        </div>

        <div className="status-section">
          <RequestStatusTracker
            request={request}
            foodItem={relatedFood}
            userType={user?.userType}
            onStatusUpdate={handleStatusUpdate}
          />
        </div>
      </div>

      <div className="request-details-actions">
        {canCancelRequest() && (
          <button 
            onClick={handleCancelRequest}
            className="cancel-btn"
            disabled={loading}
          >
            {loading ? 'Cancelling...' : 'Cancel Request'}
          </button>
        )}
        
        <button onClick={onClose} className="close-action-btn">
          Close
        </button>
      </div>
    </div>
  )
}

export default RequestDetails
