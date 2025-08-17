import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './History.css'

const History = () => {
  const { user } = useAuth()
  const { getUserHistory } = useFood()
  
  const userHistory = getUserHistory(user.id)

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
      case 'accepted': return '#4CAF50'
      case 'completed': return '#2196F3'
      case 'cancelled': return '#f44336'
      default: return '#666'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳'
      case 'accepted': return '✅'
      case 'completed': return '🎉'
      case 'cancelled': return '❌'
      default: return '📋'
    }
  }

  if (userHistory.length === 0) {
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
        <p>You have {userHistory.length} transaction{userHistory.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="history-list">
        {userHistory.map((item) => (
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
                {formatDate(item.requestedAt)}
              </div>
            </div>
            
            <div className="history-item-content">
              <div className="history-item-details">
                {user.userType === 'Provider' ? (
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
                )}
                
                <div className="transaction-type">
                  {user.userType === 'Provider' ? (
                    <span className="type-badge provider-badge">
                      📤 Food Shared
                    </span>
                  ) : (
                    <span className="type-badge receiver-badge">
                      📥 Food Requested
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
