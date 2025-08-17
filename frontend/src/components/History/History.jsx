import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './History.css'

const History = () => {
  const { user } = useAuth()
  const { getUserHistory, foods, getUserFoods } = useFood()

  const userHistory = getUserHistory(user.id)

  // Get delivered food items for providers
  const getDeliveredFoods = () => {
    if (user.userType === 'Provider') {
      const userFoods = getUserFoods(user.id || user.userId)
      return userFoods.filter(food =>
        food.status === 'Delivered' || food.status === 'completed'
      ).map(food => ({
        id: `delivered-${food.id}`,
        foodName: food.name,
        status: 'Delivered',
        deliveredAt: food.updatedAt || food.createdAt,
        providerId: food.providerId,
        providerName: food.providerName,
        providerPhone: food.providerPhone,
        quantity: food.quantity,
        location: food.location,
        type: 'delivered'
      }))
    }
    return []
  }

  // Combine history and delivered foods
  const allHistory = [
    ...userHistory.map(item => ({
      ...item,
      type: item.type === 'request' ? 'request' : 'acceptance'
    })),
    ...getDeliveredFoods()
  ].sort((a, b) => {
    const dateA = new Date(a.deliveredAt || a.acceptedAt || a.requestedAt)
    const dateB = new Date(b.deliveredAt || b.acceptedAt || b.requestedAt)
    return dateB - dateA // Most recent first
  })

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
      case 'pending': return '#FF9800'
      case 'Accepted': return '#FF9800'
      case 'accepted': return '#4CAF50'
      case 'Ready for Pickup': return '#9C27B0'
      case 'Picked': return '#2196F3'
      case 'Delivered': return '#4CAF50'
      case 'completed': return '#2196F3'
      case 'cancelled': return '#f44336'
      default: return '#666'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳'
      case 'Accepted': return '🤝'
      case 'accepted': return '✅'
      case 'Ready for Pickup': return '📦'
      case 'Picked': return '🚚'
      case 'Delivered': return '🎉'
      case 'completed': return '🎉'
      case 'cancelled': return '❌'
      default: return '📋'
    }
  }

  if (allHistory.length === 0) {
    return (
      <div className="history-container">
        <div className="history-header">
          <h2>History</h2>
          <p>Your food sharing activity</p>
        </div>
        
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No history yet</h3>
          <p>
            {user.userType === 'Provider' 
              ? 'Start sharing food to see your activity here!'
              : 'Start requesting food to see your activity here!'
            }
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h2>History</h2>
        <p>You have {allHistory.length} transaction{allHistory.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="history-list">
        {allHistory.map((item) => (
          <div key={item.id} className="history-item">
            <div className="history-item-header">
              <div className="history-item-title">
                <h3>{item.foodName}</h3>
                <div 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(item.status) }}
                >
                  <span className="status-icon">{getStatusIcon(item.status)}</span>
                  <span className="status-text">{item.status}</span>
                </div>
              </div>
              <div className="history-item-date">
                {formatDate(item.deliveredAt || item.acceptedAt || item.requestedAt)}
              </div>
            </div>
            
            <div className="history-item-content">
              <div className="history-item-details">
                {item.type === 'delivered' ? (
                  // Delivered food item
                  <div className="detail-section">
                    <h4>Food Details:</h4>
                    <div className="food-details">
                      <span className="detail-item">📍 {item.location}</span>
                      <span className="detail-item">🍽️ {item.quantity} servings</span>
                    </div>
                  </div>
                ) : item.type === 'request' ? (
                  // Food request
                  <div className="detail-section">
                    <h4>Request Details:</h4>
                    <div className="food-details">
                      <span className="detail-item">🍽️ {item.servings} servings</span>
                      <span className="detail-item">📅 Needed: {new Date(item.preferredTime).toLocaleDateString()}</span>
                      <span className="detail-item">⚡ {item.urgency}</span>
                      {item.notes && <span className="detail-item">📝 {item.notes}</span>}
                    </div>
                  </div>
                ) : (
                  // Acceptance history
                  user.userType === 'Provider' ? (
                    <div className="detail-section">
                      <h4>Requested by:</h4>
                      <div className="contact-info">
                        <span className="contact-icon">📞</span>
                        <span>{item.receiverPhone}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="detail-section">
                      <h4>Provider:</h4>
                      <div className="contact-info">
                        <span className="contact-icon">📞</span>
                        <span>{item.providerPhone}</span>
                      </div>
                    </div>
                  )
                )}

                <div className="transaction-type">
                  {item.type === 'delivered' ? (
                    <span className="type-badge delivered-badge">
                      ✅ Food Delivered
                    </span>
                  ) : item.type === 'request' ? (
                    <span className="type-badge request-badge">
                      🔍 Food Request
                    </span>
                  ) : user.userType === 'Provider' ? (
                    <span className="type-badge provider-badge">
                      📤 Food Shared
                    </span>
                  ) : (
                    <span className="type-badge receiver-badge">
                      📥 Food Accepted
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default History
