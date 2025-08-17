
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './FoodList.css'

const FoodList = () => {
  const { user } = useAuth()
  const { foods, getUserFoods, deleteFood, updateFood, loading } = useFood()

  // Foods are already loaded by FoodContext, no need to reload here
  // useEffect(() => {
  //   if (user) {
  //     loadFoods()
  //   }
  // }, [user])

  const userFoods = getUserFoods(user.id || user.userId)

  // Debug: Check if foods are loading correctly
  console.log('FoodList - User ID:', user?.id || user?.userId)
  console.log('FoodList - User object:', user)
  console.log('FoodList - Total foods:', foods.length)
  console.log('FoodList - All foods:', foods)
  console.log('FoodList - User foods:', userFoods.length)
  console.log('FoodList - User foods details:', userFoods)

  // Debug each food item to see providerId structure
  foods.forEach((food, index) => {
    console.log(`Food ${index + 1}:`, {
      id: food.id,
      name: food.name,
      providerId: food.providerId,
      providerIdType: typeof food.providerId,
      matchesUser: food.providerId === (user?.id || user?.userId)
    })
  })

  const handleDelete = (foodId) => {
    if (window.confirm('Are you sure you want to delete this food item?')) {
      deleteFood(foodId)
    }
  }

  const handleStatusChange = (foodId, newStatus) => {
    console.log('FoodList - handleStatusChange called:', { foodId, newStatus })
    updateFood(foodId, { status: newStatus })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return '#4CAF50'
      case 'Available': return '#4CAF50'
      case 'Accepted': return '#FF9800'
      case 'Ready for Pickup': return '#9C27B0'
      case 'Picked': return '#2196F3'
      case 'Delivered': return '#607D8B'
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

  if (loading) {
    return (
      <div className="food-list-container">
        <div className="food-list-header">
          <h2>My Food Items</h2>
          <p>Loading your food items...</p>
        </div>

        <div className="loading-state">
          <div className="loading-spinner">🔄</div>
          <p>Loading...</p>
        </div>
      </div>
    )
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
                      {food.pricing === 'free'
                        ? 'Free'
                        : food.price
                          ? `₹${food.price}`
                          : 'Negotiable'
                      }
                    </span>
                  </div>

                  {food.canDeliver && (
                    <div className="detail-item">
                      <span className="detail-label">Delivery:</span>
                      <span className="detail-value">
                        Within {food.deliveryRadius || 1} km
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="food-meta">
                <p className="created-date">
                  Added: {formatDate(food.createdAt)}
                </p>
              </div>
            </div>
            
            <div className="food-card-actions">
              {/* Show different actions based on food status */}
              {(food.status === 'available' || food.status === 'Available') && (
                <>
                  <button
                    onClick={() => handleDelete(food.id)}
                    className="action-btn delete-btn"
                  >
                    Delete
                  </button>
                </>
              )}

              {food.status === 'Accepted' && (
                <button
                  onClick={() => handleStatusChange(food.id, 'Picked')}
                  className="action-btn ready-btn"
                >
                  Ready for Pickup
                </button>
              )}

              {food.status === 'Ready for Pickup' && (
                <button
                  onClick={() => handleStatusChange(food.id, 'Picked')}
                  className="action-btn picked-btn"
                >
                  Mark as Picked
                </button>
              )}

              {food.status === 'Picked' && (
                <button
                  onClick={() => handleStatusChange(food.id, 'Delivered')}
                  className="action-btn delivered-btn"
                >
                  Mark as Delivered
                </button>
              )}

              {(food.status === 'Delivered' || food.status === 'completed') && (
                <div className="status-message">
                  <span className="completed-text">✅ Completed</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FoodList
