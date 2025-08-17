import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useFood } from '../../context/FoodContext'
import './AddFood.css'

const AddFood = () => {
  const { user } = useAuth()
  const { addFood } = useFood()
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    quantity: '',
    availableHours: '',
    location: '',
    providerType: 'home', // 'home' or 'hotel'
    pricing: 'free', // 'free' or 'paid'
    price: '',
    category: '',
    image: ''
  })
  
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const categories = [
    'Main Course',
    'Snacks',
    'Desserts',
    'Beverages',
    'Fruits',
    'Vegetables',
    'Bakery Items',
    'Other'
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const foodData = {
        ...formData,
        providerId: user.id,
        providerPhone: user.phoneNumber,
        providerName: user.name || 'Anonymous',
        quantity: parseInt(formData.quantity),
        price: formData.pricing === 'paid' ? parseFloat(formData.price) : 0
      }
      
      addFood(foodData)
      setSuccess(true)
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        quantity: '',
        availableHours: '',
        location: '',
        providerType: 'home',
        pricing: 'free',
        price: '',
        category: '',
        image: ''
      })
      
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      console.error('Error adding food:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-food-container">
      <div className="add-food-header">
        <h2>Add Food Item</h2>
        <p>Share your food with the community</p>
      </div>

      {success && (
        <div className="success-message">
          ✅ Food item added successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="add-food-form">
        <div className="form-row">
          <div className="form-group">
            <label>Food Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Homemade Biryani"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
            >
              <option value="">Select category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe your food item..."
            rows="3"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Quantity (servings) *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              placeholder="e.g., 4"
              min="1"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Available Hours *</label>
            <input
              type="text"
              name="availableHours"
              value={formData.availableHours}
              onChange={handleInputChange}
              placeholder="e.g., 2-4 PM or 2 hours"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Location *</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            placeholder="Your area/address"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Provider Type *</label>
            <select
              name="providerType"
              value={formData.providerType}
              onChange={handleInputChange}
              required
            >
              <option value="home">Home Cook</option>
              <option value="hotel">Hotel/Restaurant</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Pricing *</label>
            <select
              name="pricing"
              value={formData.pricing}
              onChange={handleInputChange}
              required
            >
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        {formData.pricing === 'paid' && (
          <div className="form-group">
            <label>Price (₹) *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="Enter price"
              min="0"
              step="0.01"
              required
            />
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Adding...' : 'Add Food Item'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddFood
