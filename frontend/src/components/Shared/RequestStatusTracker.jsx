import React from 'react'
import './RequestStatusTracker.css'

const RequestStatusTracker = ({ request, foodItem, userType, onStatusUpdate }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Not yet'
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusSteps = () => {
    const steps = [
      {
        id: 'requested',
        label: 'Request Created',
        icon: '📝',
        description: 'Food request submitted',
        completed: true,
        date: request.requestedAt
      },
      {
        id: 'fulfilled',
        label: 'Request Fulfilled',
        icon: '✅',
        description: 'Provider accepted and made food available',
        completed: request.status === 'Fulfilled' || (foodItem && ['Available', 'Accepted', 'Picked', 'Delivered'].includes(foodItem.status)),
        date: request.fulfilledAt
      },
      {
        id: 'accepted',
        label: 'Food Accepted',
        icon: '🤝',
        description: 'Requester accepted the offered food',
        completed: foodItem && ['Accepted', 'Picked', 'Delivered'].includes(foodItem.status),
        date: foodItem?.acceptedAt
      },
      {
        id: 'picked',
        label: 'Ready for Pickup',
        icon: '📦',
        description: 'Food is ready for pickup/delivery',
        completed: foodItem && ['Picked', 'Delivered'].includes(foodItem.status),
        date: foodItem?.pickedAt
      },
      {
        id: 'delivered',
        label: 'Delivered',
        icon: '🚚',
        description: 'Food successfully delivered',
        completed: foodItem && foodItem.status === 'Delivered',
        date: foodItem?.deliveredAt
      }
    ]

    // Handle cancelled status
    if (request.status === 'Cancelled' || (foodItem && foodItem.status === 'Cancelled')) {
      steps.push({
        id: 'cancelled',
        label: 'Cancelled',
        icon: '❌',
        description: 'Request or food item was cancelled',
        completed: true,
        date: request.cancelledAt || foodItem?.cancelledAt,
        isError: true
      })
    }

    return steps
  }

  const getCurrentStep = () => {
    const steps = getStatusSteps()
    const completedSteps = steps.filter(step => step.completed && !step.isError)
    return completedSteps.length > 0 ? completedSteps[completedSteps.length - 1] : steps[0]
  }

  const getNextActions = () => {
    if (!foodItem) return []

    const actions = []
    
    if (userType === 'Provider') {
      if (foodItem.status === 'Available') {
        actions.push({
          label: 'Mark as Accepted',
          action: () => onStatusUpdate?.(foodItem.id, 'Accepted'),
          description: 'Requester has accepted your food'
        })
      } else if (foodItem.status === 'Accepted') {
        actions.push({
          label: 'Ready for Pickup',
          action: () => onStatusUpdate?.(foodItem.id, 'Picked'),
          description: 'Food is prepared and ready'
        })
      } else if (foodItem.status === 'Picked') {
        actions.push({
          label: 'Mark as Delivered',
          action: () => onStatusUpdate?.(foodItem.id, 'Delivered'),
          description: 'Food has been delivered'
        })
      }
    } else if (userType === 'Receiver') {
      if (foodItem.status === 'Available') {
        actions.push({
          label: 'Accept Food',
          action: () => onStatusUpdate?.(foodItem.id, 'Accepted'),
          description: 'Accept this food offering'
        })
      }
    }

    return actions
  }

  const steps = getStatusSteps()
  const currentStep = getCurrentStep()
  const nextActions = getNextActions()

  return (
    <div className="request-status-tracker">
      <div className="status-header">
        <h3>Request Status</h3>
        <div className="current-status">
          <span className="status-icon">{currentStep.icon}</span>
          <span className="status-text">{currentStep.label}</span>
        </div>
      </div>

      <div className="status-timeline">
        {steps.map((step, index) => (
          <div 
            key={step.id} 
            className={`timeline-step ${step.completed ? 'completed' : 'pending'} ${step.isError ? 'error' : ''}`}
          >
            <div className="step-connector">
              {index < steps.length - 1 && (
                <div className={`connector-line ${step.completed ? 'completed' : 'pending'}`} />
              )}
            </div>
            
            <div className="step-icon">
              <span>{step.icon}</span>
            </div>
            
            <div className="step-content">
              <div className="step-title">{step.label}</div>
              <div className="step-description">{step.description}</div>
              <div className="step-date">{formatDate(step.date)}</div>
            </div>
          </div>
        ))}
      </div>

      {nextActions.length > 0 && (
        <div className="next-actions">
          <h4>Available Actions</h4>
          <div className="actions-list">
            {nextActions.map((action, index) => (
              <div key={index} className="action-item">
                <button 
                  onClick={action.action}
                  className="action-btn"
                >
                  {action.label}
                </button>
                <span className="action-description">{action.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="status-details">
        <div className="detail-section">
          <h4>Request Details</h4>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Food Type:</span>
              <span className="value">{request.foodType}</span>
            </div>
            <div className="detail-item">
              <span className="label">Servings:</span>
              <span className="value">{request.servings}</span>
            </div>
            <div className="detail-item">
              <span className="label">Urgency:</span>
              <span className="value">{request.urgency}</span>
            </div>
            <div className="detail-item">
              <span className="label">Needed by:</span>
              <span className="value">{formatDate(request.preferredTime)}</span>
            </div>
          </div>
        </div>

        {foodItem && (
          <div className="detail-section">
            <h4>Fulfillment Details</h4>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">Food Name:</span>
                <span className="value">{foodItem.name}</span>
              </div>
              <div className="detail-item">
                <span className="label">Provider:</span>
                <span className="value">{foodItem.providerName}</span>
              </div>
              <div className="detail-item">
                <span className="label">Quantity:</span>
                <span className="value">{foodItem.quantity} servings</span>
              </div>
              <div className="detail-item">
                <span className="label">Pricing:</span>
                <span className="value">
                  {foodItem.pricing === 'free' ? 'Free' : `₹${foodItem.price}`}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {(request.notes || foodItem?.description) && (
        <div className="additional-info">
          {request.notes && (
            <div className="info-section">
              <h4>Request Notes</h4>
              <p>{request.notes}</p>
            </div>
          )}
          {foodItem?.description && (
            <div className="info-section">
              <h4>Food Description</h4>
              <p>{foodItem.description}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default RequestStatusTracker
