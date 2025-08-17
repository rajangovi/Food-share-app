import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './AvailableFood.css'

const AvailableFood = () => {
  const { user } = useAuth()
  const { getAvailableFoods, requestFood } = useFood()
  
  const [filters, setFilters] = useState({
    category: '',
    pricing: '',
    providerType: '',
    search: ''
  })
  
  const availableFoods = getAvailableFoods()
  
  const filteredFoods = availableFoods.filter(food => {
    const matchesCategory = !filters.category || food.category === filters.category
    const matchesPricing = !filters.pricing || food.pricing === filters.pricing
    const matchesProviderType = !filters.providerType || food.providerType === filters.providerType
    const matchesSearch = !filters.search || 
      food.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      food.description?.toLowerCase().includes(filters.search.toLowerCase())
    
    return matchesCategory && matchesPricing && matchesProviderType && matchesSearch
  })

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleRequest = (foodId) => {
    const success = requestFood(foodId, user.id, user.phoneNumber)
    if (success) {
      alert('Food requested successfully! The provider will be notified.')
    } else {
      alert('Failed to request food. Please try again.')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const categories = [
    'Main Course', 'Snacks', 'Desserts', 'Beverages', 
    'Fruits', 'Vegetables', 'Bakery Items', 'Other'
  ]

  return (
    <div className="available-food-container">
      <div className="available-food-header">
        <h2>Available Food</h2>
        <p>Find and request food from your community</p>
      </div>

      <div className="filters-section">
        <div className="search-bar">
          <input
            type="text"
            name="search"
            placeholder="Search food items..."
            value={filters.search}
            onChange={handleFilterChange}
            className="search-input"
          />
        </div>
        
        <div className="filters-row">
          <select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <select
            name="pricing"
            value={filters.pricing}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Pricing</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
          
          <select
            name="providerType"
            value={filters.providerType}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Providers</option>
            <option value="home">Home Cooks</option>
            <option value="hotel">Hotels/Restaurants</option>
          </select>
        </div>
      </div>

      {filteredFoods.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No food items found</h3>
          <p>Try adjusting your filters or check back later for new items.</p>
        </div>
      ) : (
        <div className="food-grid">
          {filteredFoods.map((food) => (
            <div key={food.id} className="food-card">
              <div className="food-card-header">
                <h3>{food.name}</h3>
                <div className="price-badge">
                  {food.pricing === 'free' ? 'FREE' : `₹${food.price}`}
                </div>
              </div>
              
              <div className="food-card-content">
                <div className="food-tags">
                  <span className="category-tag">{food.category}</span>
                  <span className="provider-tag">
                    {food.providerType === 'home' ? '🏠 Home' : '🏨 Restaurant'}
                  </span>
                </div>
                
                {food.description && (
                  <p className="food-description">{food.description}</p>
                )}
                
                <div className="food-details">
                  <div className="detail-item">
                    <span className="detail-icon">🍽️</span>
                    <span>{food.quantity} servings</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-icon">⏰</span>
                    <span>{food.availableHours}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-icon">📍</span>
                    <span>{food.location}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-icon">👤</span>
                    <span>{food.providerName}</span>
                  </div>
                </div>
                
                <div className="food-meta">
                  <p className="posted-date">
                    Posted: {formatDate(food.createdAt)}
                  </p>
                </div>
              </div>
              
              <div className="food-card-actions">
                <button
                  onClick={() => handleRequest(food.id)}
                  className="request-btn"
                >
                  Request Food
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AvailableFood
