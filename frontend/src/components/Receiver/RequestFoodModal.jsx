import React, { useState } from 'react'
import './RequestFoodModal.css'

const RequestFoodModal = ({ food, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    servings: 1,
    preferredTime: '',
    notes: '',
    urgency: 'normal'
  })

  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.servings || formData.servings < 1) {
      newErrors.servings = 'Please specify number of servings needed'
    }

    if (formData.servings > food.quantity) {
      newErrors.servings = `Only ${food.quantity} servings available`
    }

    if (!formData.preferredTime) {
      newErrors.preferredTime = 'Please specify when you need the food'
    } else {
      const selectedTime = new Date(formData.preferredTime)
      const now = new Date()
      if (selectedTime <= now) {
        newErrors.preferredTime = 'Please select a future time'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (validateForm()) {
      onSubmit({
        ...formData,
        servings: parseInt(formData.servings)
      })
    }
  }

  const getMinDateTime = () => {
    const now = new Date()
    now.setMinutes(now.getMinutes() + 30) // Minimum 30 minutes from now
    return now.toISOString().slice(0, 16)
  }

  const getMaxDateTime = () => {
    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 7) // Maximum 7 days from now
    return maxDate.toISOString().slice(0, 16)
  }

  return (
    <div className="modal-overlay">
      <div className="request-modal">
        <div className="modal-header">
          <h2>Request Food</h2>
          <button onClick={onCancel} className="close-btn">×</button>
        </div>

        <div className="food-summary">
          <h3>{food.name}</h3>
          <p className="food-details">
            <span className="provider">By: {food.providerName}</span>
            <span className="available">Available: {food.quantity} servings</span>
            <span className="location">📍 {food.location}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="request-form">
          <div className="form-group">
            <label htmlFor="servings">
              Number of Servings Needed *
            </label>
            <input
              type="number"
              id="servings"
              name="servings"
              value={formData.servings}
              onChange={handleChange}
              min="1"
              max={food.quantity}
              required
            />
            {errors.servings && <span className="error">{errors.servings}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="preferredTime">
              When do you need the food? *
            </label>
            <input
              type="datetime-local"
              id="preferredTime"
              name="preferredTime"
              value={formData.preferredTime}
              onChange={handleChange}
              min={getMinDateTime()}
              max={getMaxDateTime()}
              required
            />
            {errors.preferredTime && <span className="error">{errors.preferredTime}</span>}
            <small className="help-text">
              Select a time between 30 minutes from now and 7 days ahead
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="urgency">
              Urgency Level
            </label>
            <select
              id="urgency"
              name="urgency"
              value={formData.urgency}
              onChange={handleChange}
            >
              <option value="low">Low - Can wait</option>
              <option value="normal">Normal</option>
              <option value="high">High - Needed soon</option>
              <option value="urgent">Urgent - Immediate need</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="notes">
              Additional Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any special requirements, dietary restrictions, or additional information..."
              rows="3"
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onCancel} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Send Request
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RequestFoodModal
