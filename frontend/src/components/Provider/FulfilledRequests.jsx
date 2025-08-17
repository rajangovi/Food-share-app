import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './FulfilledRequests.css'

const FulfilledRequests = () => {
  const { user } = useAuth()
  const { getFulfilledRequestsByProvider, foods } = useFood()
  
  const [fulfilledRequests, setFulfilledRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFulfilledRequests()
  }, [])

  const loadFulfilledRequests = async () => {
    try {
      setLoading(true)
      const providerId = user?.id || user?.userId
      const requests = await getFulfilledRequestsByProvider(providerId)

      // Enhance requests with food item details
      const enhancedRequests = requests.map(request => {
        const relatedFood = foods.find(food => food.id === request.availableFoodId)
        return {
          ...request,
          foodItem: relatedFood
        }
      })

      setFulfilledRequests(enhancedRequests)
    } catch (error) {
      console.error('Error loading fulfilled requests:', error)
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'Fulfilled': return '#28a745'
      case 'Accepted': return '#007bff'
      case 'Picked': return '#fd7e14'
      case 'Delivered': return '#6f42c1'
      case 'Cancelled': return '#dc3545'
      default: return '#6c757d'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Fulfilled': return '✅'
      case 'Accepted': return '🤝'
      case 'Picked': return '📦'
      case 'Delivered': return '🚚'
      case 'Cancelled': return '❌'
      default: return '❓'
    }
  }

  if (loading) {
    return (
      <div className="fulfilled-requests-container">
        <div className="loading-state">
          <div className="loading-spinner">🔄</div>
          <p>Loading fulfilled requests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fulfilled-requests-container">
      <div className="fulfilled-requests-header">
        <h2>Fulfilled Requests</h2>
        <p>Track the requests you've fulfilled and their current status</p>
        <button onClick={loadFulfilledRequests} className="refresh-btn" disabled={loading}>
          {loading ? '🔄' : '🔄'} Refresh
        </button>
      </div>

      {fulfilledRequests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No fulfilled requests yet</h3>
          <p>When you fulfill food requests, they will appear here for tracking.</p>
        </div>
      ) : (
        <div className="fulfilled-requests-list">
          {fulfilledRequests.map((request) => (
            <div key={request.id} className="fulfilled-request-card">
              <div className="request-header">
                <div className="request-title">
                  <h3>{request.foodType}</h3>
                  <span className="category-badge">{request.category}</span>
                </div>
                <div 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(request.foodItem?.status || request.status) }}
                >
                  <span className="status-icon">{getStatusIcon(request.foodItem?.status || request.status)}</span>
                  <span className="status-text">{request.foodItem?.status || request.status}</span>
                </div>
              </div>

              <div className="request-details">
                <div className="detail-section">
                  <h4>Original Request</h4>
                  <div className="detail-item">
                    <span className="detail-label">👤 Requester:</span>
                    <span className="detail-value">{request.requesterName}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">📞 Phone:</span>
                    <span className="detail-value">{request.requesterPhone}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">🍽️ Requested servings:</span>
                    <span className="detail-value">{request.servings}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">⏰ Needed by:</span>
                    <span className="detail-value">{formatDate(request.preferredTime)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">📅 Requested on:</span>
                    <span className="detail-value">{formatDate(request.requestedAt)}</span>
                  </div>
                </div>

                {request.foodItem && (
                  <div className="detail-section">
                    <h4>Your Fulfillment</h4>
                    <div className="detail-item">
                      <span className="detail-label">🍽️ Food provided:</span>
                      <span className="detail-value">{request.foodItem.name}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">📊 Quantity provided:</span>
                      <span className="detail-value">{request.foodItem.quantity} servings</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">📅 Fulfilled on:</span>
                      <span className="detail-value">{formatDate(request.fulfilledAt)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">💰 Pricing:</span>
                      <span className="detail-value">
                        {request.foodItem.pricing === 'free' ? 'Free' : `₹${request.foodItem.price}`}
                      </span>
                    </div>
                    {request.foodItem.description && (
                      <div className="detail-item">
                        <span className="detail-label">📝 Description:</span>
                        <span className="detail-value">{request.foodItem.description}</span>
                      </div>
                    )}
                  </div>
                )}

                {request.notes && (
                  <div className="detail-section">
                    <h4>Special Notes</h4>
                    <div className="notes-content">
                      {request.notes}
                    </div>
                  </div>
                )}
              </div>

              <div className="request-timeline">
                <div className="timeline-item completed">
                  <div className="timeline-icon">📝</div>
                  <div className="timeline-content">
                    <strong>Request Created</strong>
                    <span>{formatDate(request.requestedAt)}</span>
                  </div>
                </div>
                
                <div className="timeline-item completed">
                  <div className="timeline-icon">✅</div>
                  <div className="timeline-content">
                    <strong>Request Fulfilled</strong>
                    <span>{formatDate(request.fulfilledAt)}</span>
                  </div>
                </div>

                {request.foodItem?.status === 'Accepted' && (
                  <div className="timeline-item completed">
                    <div className="timeline-icon">🤝</div>
                    <div className="timeline-content">
                      <strong>Food Accepted</strong>
                      <span>Requester accepted your food</span>
                    </div>
                  </div>
                )}

                {request.foodItem?.status === 'Picked' && (
                  <div className="timeline-item completed">
                    <div className="timeline-icon">📦</div>
                    <div className="timeline-content">
                      <strong>Food Picked Up</strong>
                      <span>Food ready for delivery</span>
                    </div>
                  </div>
                )}

                {request.foodItem?.status === 'Delivered' && (
                  <div className="timeline-item completed">
                    <div className="timeline-icon">🚚</div>
                    <div className="timeline-content">
                      <strong>Food Delivered</strong>
                      <span>Transaction completed successfully</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default FulfilledRequests
