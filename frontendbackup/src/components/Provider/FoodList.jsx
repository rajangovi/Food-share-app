import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './FoodList.css'

const FoodList = () => {
  const { user } = useAuth()
  const { getUserFoods, deleteFood, updateFood } = useFood()
  
  const userFoods = getUserFoods(user.id)

  const handleDelete = (foodId) => {
    if (window.confirm('Are you sure you want to delete this food item?')) {
      deleteFood(foodId)
    }
  }

  const handleStatusChange = (foodId, newStatus) => {
    updateFood(foodId, { status: newStatus })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return '#4CAF50'
      case 'requested': return '#FF9800'
      case 'completed': return '#2196F3'
      default: return '#666'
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

  if (userFoods.length === 0) {
    return (
      <div className="food-list-container">
        <div className="food-list-header">
          <h2>My Food Items</h2>
          <p>Manage your shared food items</p>
        </div>
        
        <div className="empty-state">
          <div className="empty-icon">🍽️</div>
          <h3>No food items yet</h3>
          <p>Start sharing food with your community by adding your first item!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="food-list-container">
      <div className="food-list-header">
        <h2>My Food Items</h2>
        <p>You have {userFoods.length} food item{userFoods.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="food-grid">
        {userFoods.map((food) => (
          <div key={food.id} className="food-card">
            <div className="food-card-header">
              <h3>{food.name}</h3>
              <div 
                className="status-badge"
                style={{ backgroundColor: getStatusColor(food.status) }}
              >
                {food.status}
              </div>
            </div>
            
            <div className="food-card-content">
              <div className="food-info">
                <p className="food-category">{food.category}</p>
                {food.description && (
                  <p className="food-description">{food.description}</p>
                )}
                
                <div className="food-details">
                  <div className="detail-item">
                    <span className="detail-label">Quantity:</span>
                    <span className="detail-value">{food.quantity} servings</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Available:</span>
                    <span className="detail-value">{food.availableHours}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Location:</span>
                    <span className="detail-value">{food.location}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Type:</span>
                    <span className="detail-value">
                      {food.providerType === 'home' ? 'Home Cook' : 'Hotel/Restaurant'}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Price:</span>
                    <span className="detail-value">
                      {food.pricing === 'free' ? 'Free' : `₹${food.price}`}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="food-meta">
                <p className="created-date">
                  Added: {formatDate(food.createdAt)}
                </p>
              </div>
            </div>
            
            <div className="food-card-actions">
              {food.status === 'available' && (
                <button
                  onClick={() => handleStatusChange(food.id, 'completed')}
                  className="action-btn complete-btn"
                >
                  Mark Complete
                </button>
              )}
              
              <button
                onClick={() => handleDelete(food.id)}
                className="action-btn delete-btn"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FoodList
