# Backend Implementation for Food Requests

## Missing Backend Endpoint

The frontend is trying to call `POST /api/requests` but this endpoint doesn't exist in the backend yet.

## Required Backend Implementation

### 1. Create Requests Route Handler

Create `routes/requests.js` in the backend:

```javascript
const express = require('express');
const router = express.Router();

// Create a new food request
router.post('/', async (req, res) => {
  try {
    const {
      requesterId,
      requesterName,
      requesterPhone,
      foodType,
      category,
      servings,
      preferredTime,
      urgency,
      notes,
      maxDistance,
      pricing
    } = req.body;

    // Validate required fields
    if (!requesterId || !requesterName || !foodType || !category || !servings || !preferredTime) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields'
      });
    }

    // Create request object
    const newRequest = {
      id: `request-${Date.now()}`,
      type: 'request',
      requesterId,
      requesterName,
      requesterPhone,
      foodType,
      category,
      servings: parseInt(servings),
      preferredTime,
      urgency: urgency || 'normal',
      notes: notes || '',
      maxDistance: maxDistance || 5,
      pricing: pricing || 'any',
      status: 'Requested',
      requestedAt: new Date().toISOString()
    };

    // TODO: Save to database
    // For now, you can save to a JSON file or in-memory array
    
    res.status(201).json({
      status: 'success',
      data: newRequest,
      message: 'Food request created successfully'
    });

  } catch (error) {
    console.error('Error creating food request:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// Get requests by receiver
router.get('/receiver/:receiverId', async (req, res) => {
  try {
    const { receiverId } = req.params;
    
    // TODO: Fetch from database
    // For now, return empty array
    
    res.json({
      status: 'success',
      data: []
    });
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// Get requests by provider (for matching)
router.get('/provider/:providerId', async (req, res) => {
  try {
    const { providerId } = req.params;
    
    // TODO: Fetch requests that match provider's location/preferences
    // For now, return empty array
    
    res.json({
      status: 'success',
      data: []
    });
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

module.exports = router;
```

### 2. Add Route to Main Server

In your main server file (e.g., `server.js` or `app.js`), add:

```javascript
// Add this line with other route imports
app.use('/api/requests', require('./routes/requests'));
```

### 3. Test the Endpoint

After implementing, test with:

```bash
curl -X POST http://localhost:5000/api/requests \
  -H "Content-Type: application/json" \
  -d '{
    "requesterId": "user123",
    "requesterName": "John Doe",
    "requesterPhone": "+1234567890",
    "foodType": "Biryani",
    "category": "Main Course",
    "servings": 2,
    "preferredTime": "2024-07-06T18:00:00.000Z",
    "urgency": "normal",
    "notes": "Vegetarian preferred"
  }'
```

## Current Status

- ✅ Frontend implementation complete
- ✅ Demo mode enabled as temporary solution
- ❌ Backend `/api/requests` endpoint missing
- ❌ Database schema for requests not implemented

## Next Steps

1. Implement the backend requests endpoint
2. Set up database schema for food requests
3. Add request matching logic for providers
4. Disable demo mode and test with real backend
