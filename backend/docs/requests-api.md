# Requests API Documentation

The `/api/requests` endpoint provides a unified interface for managing food requests in the FoodShare application.

## Base URL
```
http://localhost:5000/api/requests
```

## Authentication
All endpoints require authentication via Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### 1. Get All Requests
**GET** `/api/requests`

Retrieves requests based on user type:
- **Providers**: Get requests for their food items
- **Receivers**: Get requests they have made

#### Query Parameters
- `status` (optional): Filter by status (`Requested`, `Accepted`, `Picked`, `Delivered`, `Cancelled`)
- `userType` (optional): Filter by user type (`provider`, `receiver`)
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)

#### Example Request
```bash
curl -X GET "http://localhost:5000/api/requests?status=Requested&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Example Response
```json
{
  "status": "success",
  "data": {
    "requests": [
      {
        "_id": "DGFT017",
        "foodName": "Delicious Biryani",
        "description": "Homemade chicken biryani",
        "category": "Main Course",
        "quantity": 2,
        "location": "Koramangala, Bangalore",
        "status": "Requested",
        "pricing": "free",
        "price": 0,
        "formattedPrice": "Free",
        "provider": {
          "_id": "DGPRO01",
          "name": "John Doe",
          "location": "Bangalore"
        },
        "receiver": {
          "_id": "DGRES01",
          "name": "Jane Smith",
          "location": "Bangalore"
        },
        "timestamps": {
          "createdAt": "2025-01-15T10:00:00.000Z",
          "requestedAt": "2025-01-15T10:30:00.000Z",
          "acceptedAt": null,
          "pickedAt": null,
          "deliveredAt": null
        },
        "logs": [...]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    },
    "userType": "provider",
    "userProfile": {
      "_id": "DGPRO01",
      "name": "John Doe",
      "location": "Bangalore"
    }
  }
}
```

### 2. Get Request by ID
**GET** `/api/requests/:requestId`

Retrieves detailed information about a specific request.

#### Parameters
- `requestId`: The ID of the request (food transaction ID)

#### Example Request
```bash
curl -X GET "http://localhost:5000/api/requests/DGFT017" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Example Response
```json
{
  "status": "success",
  "data": {
    "_id": "DGFT017",
    "foodName": "Delicious Biryani",
    "description": "Homemade chicken biryani with raita",
    "category": "Main Course",
    "quantity": 2,
    "location": "Koramangala, Bangalore",
    "coordinates": {
      "latitude": 12.9352,
      "longitude": 77.6245
    },
    "status": "Requested",
    "pricing": "free",
    "price": 0,
    "formattedPrice": "Free",
    "canDeliver": true,
    "deliveryRadius": 5,
    "provider": {
      "_id": "DGPRO01",
      "name": "John Doe",
      "location": "Bangalore",
      "phoneNumber": "9876543210"
    },
    "receiver": {
      "_id": "DGRES01",
      "name": "Jane Smith",
      "location": "Bangalore",
      "phoneNumber": "8123456789"
    },
    "timestamps": {
      "createdAt": "2025-01-15T10:00:00.000Z",
      "requestedAt": "2025-01-15T10:30:00.000Z",
      "acceptedAt": null,
      "pickedAt": null,
      "deliveredAt": null,
      "expiresAt": "2025-01-16T10:00:00.000Z"
    },
    "logs": [
      {
        "oldStatus": "Available",
        "newStatus": "Requested",
        "remarks": "Food requested by Jane Smith",
        "loggedAt": "2025-01-15T10:30:00.000Z",
        "loggedBy": "DGU02"
      }
    ]
  }
}
```

### 3. Update Request Status
**PUT** `/api/requests/:requestId`

Updates the status of a request. Permissions vary by user type:
- **Providers**: Can update to `Accepted`, `Picked`, `Delivered`, `Cancelled`
- **Receivers**: Can only update to `Cancelled`

#### Parameters
- `requestId`: The ID of the request to update

#### Request Body
```json
{
  "status": "Accepted",
  "remarks": "Request accepted, food will be ready in 30 minutes"
}
```

#### Body Parameters
- `status` (required): New status (`Accepted`, `Picked`, `Delivered`, `Cancelled`)
- `remarks` (optional): Additional comments (max 300 characters)

#### Example Request
```bash
curl -X PUT "http://localhost:5000/api/requests/DGFT017" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Accepted",
    "remarks": "Request accepted, food ready for pickup"
  }'
```

#### Example Response
```json
{
  "status": "success",
  "message": "Request accepted successfully",
  "data": {
    "_id": "DGFT017",
    "name": "Delicious Biryani",
    "status": "Accepted",
    "acceptedAt": "2025-01-15T11:00:00.000Z",
    "logs": [...]
  }
}
```

## Status Flow

The request status follows this flow:
1. **Available** → Food is posted by provider
2. **Requested** → Receiver requests the food
3. **Accepted** → Provider accepts the request
4. **Picked** → Provider marks food as picked/ready
5. **Delivered** → Food is delivered successfully

Alternative flows:
- Any status → **Cancelled** (by provider or receiver)

## Error Responses

### Authentication Error
```json
{
  "status": "error",
  "message": "Access token required"
}
```

### Permission Error
```json
{
  "status": "error",
  "message": "You do not have permission to view this request"
}
```

### Validation Error
```json
{
  "status": "error",
  "message": "Invalid request ID"
}
```

### Not Found Error
```json
{
  "status": "error",
  "message": "Request not found"
}
```

## Integration with Existing Endpoints

The `/api/requests` endpoint complements existing request functionality:

- **Create Request**: Use `POST /api/receivers/foods/:foodId/request`
- **Provider Requests**: Use `GET /api/providers/requests`
- **Receiver Requests**: Use `GET /api/receivers/requests`
- **Update Food Status**: Use `PUT /api/foods/:foodId`

The new unified endpoint provides a consistent interface for both providers and receivers to manage requests.
