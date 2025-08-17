import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import RequestDetails from '../Shared/RequestDetails'
import './MyRequests.css'

const MyRequests = () => {
  const { user } = useAuth()
  const { history, foods, loading } = useFood()
  
  const [myRequests, setMyRequests] = useState([])
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showRequestDetails, setShowRequestDetails] = useState(false)
  const [filter, setFilter] = useState('all') // 'all', 'active', 'fulfilled', 'completed'

  useEffect(() => {
    loadMyRequests()
  }, [history, foods])

  const loadMyRequests = () => {
    try {
      const userId = user?.id || user?.userId
      
      // Get all requests made by this user
      const userRequests = history.filter(item => 
        item.type === 'request' && 
        item.requesterId === userId
      )

      // Enhance requests with related food items
      const enhancedRequests = userRequests.map(request => {
        const relatedFood = foods.find(food => food.requestId === request.id)
        return {
          ...request,
          foodItem: relatedFood
        }
      })

      // Sort by most recent first
      enhancedRequests.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
      
      setMyRequests(enhancedRequests)
    } catch (error) {
      console.error('Error loading requests:', error)
    }
  }

  const getFilteredRequests = () => {
    switch (filter) {
      case 'active':
        return myRequests.filter(req => req.status === 'Requested')
      case 'fulfilled':
        return myRequests.filter(req => req.status === 'Fulfilled' || (req.foodItem && req.foodItem.status === 'Available'))
      case 'completed':
        return myRequests.filter(req => req.foodItem && req.foodItem.status === 'Delivered')
      default:
        return myRequests
    }
  }

  const handleViewDetails = (request) => {
    setSelectedRequest(request)
    setShowRequestDetails(true)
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

  const getStatusColor = (request) => {
    if (request.status === 'Cancelled') return '#dc3545'
    if (request.foodItem) {
      switch (request.foodItem.status) {
        case 'Available': return '#007bff'
        case 'Accepted': return '#28a745'
        case 'Picked': return '#fd7e14'
        case 'Delivered': return '#6f42c1'
        default: return '#6c757d'
      }
    }
    return request.status === 'Requested' ? '#ffc107' : '#6c757d'
  }

  const getStatusIcon = (request) => {
    if (request.status === 'Cancelled') return '❌'
    if (request.foodItem) {
      switch (request.foodItem.status) {
        case 'Available': return '🍽️'
        case 'Accepted': return '🤝'
        case 'Picked': return '📦'
        case 'Delivered': return '✅'
        default: return '❓'
      }
    }
    return request.status === 'Requested' ? '⏳' : '❓'
  }

  const getStatusText = (request) => {
    if (request.status === 'Cancelled') return 'Cancelled'
    if (request.foodItem) {
      return request.foodItem.status
    }
    return request.status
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

  const filteredRequests = getFilteredRequests()

  if (loading) {
    return (
      <div className="my-requests-container">
        <div className="loading-state">
          <div className="loading-spinner">🔄</div>
          <p>Loading your requests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="my-requests-container">
      <div className="my-requests-header">
        <h2>My Food Requests</h2>
        <p>Track all your food requests and their status</p>
      </div>

      <div className="requests-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({myRequests.length})
        </button>
        <button 
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Active ({myRequests.filter(req => req.status === 'Requested').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'fulfilled' ? 'active' : ''}`}
          onClick={() => setFilter('fulfilled')}
        >
          Fulfilled ({myRequests.filter(req => req.status === 'Fulfilled' || (req.foodItem && req.foodItem.status === 'Available')).length})
        </button>
        <button 
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed ({myRequests.filter(req => req.foodItem && req.foodItem.status === 'Delivered').length})
        </button>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🙋</div>
          <h3>No requests found</h3>
          <p>
            {filter === 'all' 
              ? "You haven't made any food requests yet. Start by requesting food you need!"
              : `No ${filter} requests found.`
            }
          </p>
        </div>
      ) : (
        <div className="requests-list">
          {filteredRequests.map((request) => (
            <div key={request.id} className="request-card">
              <div className="request-header">
                <div className="request-title">
                  <h3>{request.foodType}</h3>
                  <span className="category-badge">{request.category}</span>
                </div>
                <div className="request-badges">
                  <div 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(request) }}
                  >
                    <span className="status-icon">{getStatusIcon(request)}</span>
                    <span className="status-text">{getStatusText(request)}</span>
                  </div>
                  <div 
                    className="urgency-badge"
                    style={{ backgroundColor: getUrgencyColor(request.urgency) }}
                  >
                    {request.urgency}
                  </div>
                </div>
              </div>

              <div className="request-details">
                <div className="detail-item">
                  <span className="detail-label">🍽️ Servings:</span>
                  <span className="detail-value">{request.servings}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">⏰ Needed by:</span>
                  <span className="detail-value">{formatDate(request.preferredTime)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">📅 Requested:</span>
                  <span className="detail-value">{formatDate(request.requestedAt)}</span>
                </div>
                {request.foodItem && (
                  <>
                    <div className="detail-item">
                      <span className="detail-label">👨‍🍳 Provider:</span>
                      <span className="detail-value">{request.foodItem.providerName}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">📞 Provider phone:</span>
                      <span className="detail-value">{request.foodItem.providerPhone}</span>
                    </div>
                  </>
                )}
              </div>

              <div className="request-actions">
                <button
                  onClick={() => handleViewDetails(request)}
                  className="view-details-btn"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Request Details Modal */}
      {showRequestDetails && selectedRequest && (
        <div className="modal-overlay">
          <RequestDetails
            request={selectedRequest}
            onClose={() => {
              setShowRequestDetails(false)
              setSelectedRequest(null)
            }}
          />
        </div>
      )}
    </div>
  )
}

export default MyRequests
