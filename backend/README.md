# FoodShare Backend API

A comprehensive backend API for the FoodShare application - Share food, reduce waste.

## 🚀 Features

- **Separate Collections**: Provider and Receiver collections with dedicated controllers
- **OTP Authentication**: Secure phone-based authentication with OTP verification
- **JWT Token Management**: Access and refresh tokens stored in User collection
- **Food Management**: Complete CRUD operations for food items
- **Request System**: Food request/response workflow
- **Rating System**: Provider and receiver rating functionality
- **Dashboard Analytics**: Statistics and insights for both user types

## 📁 Project Structure

```
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── providerController.js # Provider-specific operations
│   └── receiverController.js # Receiver-specific operations
├── middleware/
│   ├── auth.js             # Authentication middleware
│   └── validation.js       # Request validation
├── models/
│   ├── User.js             # Base user model with JWT tokens
│   ├── Provider.js         # Provider profile model
│   ├── Receiver.js         # Receiver profile model
│   ├── OTP.js              # OTP management model
│   ├── FoodTransaction.js  # Food transaction model
│   ├── Request.js          # Food requests model
│   ├── File.js             # File management model
│   └── Sequence.js         # Sequence management for custom IDs
├── services/
│   └── sequenceService.js  # Sequence generation service
├── scripts/
│   └── initializeDatabase.js # Database initialization script
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── providers.js        # Provider routes
│   ├── receivers.js        # Receiver routes
│   ├── foods.js            # Public food browsing routes
│   ├── files.js            # File management routes
│   └── sequences.js        # Sequence management routes
├── .env                    # Environment variables
├── package.json            # Dependencies
└── app.js                  # Main application file
```

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd foodshare-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   - Local: `mongod`
   - Or use MongoDB Atlas (cloud)

5. **Initialize database sequences**
   ```bash
   npm run init-db
   ```

6. **Run the application**
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

## 🔧 Environment Variables

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/foodshare

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# OTP Configuration
DEMO_OTP=123456

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

## 📚 API Documentation

### Authentication Endpoints

#### **Multi-Account Support**
The system supports multiple account types per phone number:
- One phone number can have both Provider and Receiver accounts
- Each account type has separate profiles and data
- Users specify account type during login/registration

#### Check Phone Number
```http
POST /api/auth/check-phone
Content-Type: application/json

{
  "phoneNumber": "9876543210"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Phone number check completed",
  "data": {
    "phoneNumber": "9876543210",
    "existingAccounts": ["Provider"],
    "availableTypes": ["Receiver"],
    "canRegister": true,
    "canLogin": true
  }
}
```

#### Send OTP
```http
POST /api/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "9876543210",
  "purpose": "registration", // or "login"
  "userType": "Provider" // Required for registration, optional for login
}
```

**Notes:**
- For **registration**: `userType` is required
- For **login**: `userType` is optional but recommended
- If multiple accounts exist and no `userType` provided, will ask to specify type

#### Verify OTP
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "phoneNumber": "9876543210",
  "otp": "123456",
  "purpose": "registration",
  "userType": "Provider",
  "profileData": {
    "name": "John Doe",
    "location": "Mumbai",
    "providerType": "home"
  }
}
```

#### Refresh Token
```http
POST /api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

### Provider Endpoints

All provider endpoints require authentication and provider role.

#### Get Profile
```http
GET /api/providers/profile
Authorization: Bearer <access-token>
```

#### Add Food Item
```http
POST /api/providers/foods
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "Homemade Biryani",
  "description": "Delicious chicken biryani",
  "category": "Main Course",
  "quantity": 4,
  "availableHours": "2-4 PM",
  "location": "Andheri West",
  "pricing": "free",
  "providerType": "home"
}
```

#### Get Provider's Foods
```http
GET /api/providers/foods?status=available&page=1&limit=10
Authorization: Bearer <access-token>
```

#### Respond to Request
```http
PUT /api/providers/requests/{requestId}/respond
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "action": "accept",
  "pickupDetails": {
    "time": "3:00 PM",
    "location": "Building entrance"
  }
}
```

### Receiver Endpoints

All receiver endpoints require authentication and receiver role.

#### Browse Foods
```http
GET /api/receivers/foods?category=Main Course&pricing=free&page=1&limit=10
Authorization: Bearer <access-token>
```

#### Request Food
```http
POST /api/receivers/foods/{foodId}/request
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "message": "I would like to request this food item"
}
```

#### Get Receiver's Requests
```http
GET /api/receivers/requests?status=pending&page=1&limit=10
Authorization: Bearer <access-token>
```

### Public Food Endpoints

#### Browse All Foods (Public)
```http
GET /api/foods?category=Snacks&location=Mumbai&search=biryani
```

#### Get Food Details (Public)
```http
GET /api/foods/{foodId}
```

## 🗄️ Database Schema

### Collections

1. **users** - Base user information and JWT tokens
2. **providers** - Provider-specific profile data
3. **receivers** - Receiver-specific profile data
4. **otps** - OTP management and verification
5. **foodtransactions** - Food transactions posted by providers
6. **requests** - Food requests from receivers (for specific food items)
7. **foodrequests** - General food requests posted by receivers
8. **files** - File metadata and management
9. **sequences** - Auto-increment sequence management for custom IDs

### Key Relationships

- User → Provider/Receiver (1:1)
- Provider → FoodTransactions (1:Many)
- FoodTransaction → Requests (1:Many)
- Provider ← Requests → Receiver (Many:Many)

## 🔢 Custom _id Sequence System

The application uses a custom sequence system to generate human-readable, incremental `_id` values for all MongoDB collections:

### **ID Formats:**
- **Users**: `DGU01`, `DGU02`, `DGU03`...
- **Providers**: `DGPRO01`, `DGPRO02`, `DGPRO03`...
- **Receivers**: `DGRES01`, `DGRES02`, `DGRES03`...
- **Food Transactions**: `DGFT001`, `DGFT002`, `DGFT003`...
- **Requests**: `DGREQ001`, `DGREQ002`, `DGREQ003`...
- **OTPs**: `DGOTP0001`, `DGOTP0002`, `DGOTP0003`...

### **Sequence Management API:**

#### Get All Sequences
```http
GET /api/sequences
```

#### Get Sequence Statistics
```http
GET /api/sequences/stats
```

#### Reset Specific Sequence
```http
PUT /api/sequences/users/reset
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "newValue": 0
}
```

#### Initialize Sequences
```http
POST /api/sequences/initialize
Authorization: Bearer <access-token>
```

### **Features:**
- **Auto-increment**: Sequences automatically increment on document creation
- **Collision-free**: Guaranteed unique `_id` values across the system
- **Human-readable**: Easy to reference and communicate (e.g., User `DGU01`)
- **Configurable**: Prefix and padding length can be customized
- **Atomic operations**: Thread-safe sequence generation
- **Reset capability**: Admin can reset sequences when needed
- **MongoDB Native**: Uses MongoDB's `_id` field directly, no additional fields needed

## 📁 File Management System

The application includes a comprehensive file management system for handling uploads, storage, and metadata:

### **File ID Format:**
- **Files**: `DGFILE0001`, `DGFILE0002`, `DGFILE0003`...

### **Supported File Types:**
- **Images**: JPEG, PNG, GIF, WebP
- **Videos**: MP4, AVI, MOV
- **Audio**: MP3, WAV
- **Documents**: PDF, DOC, DOCX, TXT

### **File Categories:**
- `profile-image` - User profile pictures
- `food-image` - Food item photos
- `verification-document` - Identity/address proofs
- `business-license` - Business registration documents
- `food-safety-certificate` - Food safety certifications
- `other` - General files

### **Storage Structure:**
```
uploads/
├── profiles/           # Profile images
├── food-images/        # Food photos
├── verification-docs/  # Verification documents
├── documents/          # General documents
├── images/            # General images
├── videos/            # Video files
├── audio/             # Audio files
└── temp/              # Temporary files
```

### **File Management API:**

#### Upload Single File
```http
POST /api/files/upload/single
Authorization: Bearer <access-token>
Content-Type: multipart/form-data

{
  "file": <file>,
  "category": "food-image",
  "description": "Delicious homemade biryani",
  "isPublic": false,
  "associatedEntityType": "FoodTransaction",
  "associatedEntityId": "DGFT001"
}
```

#### Upload Multiple Files
```http
POST /api/files/upload/multiple
Authorization: Bearer <access-token>
Content-Type: multipart/form-data

{
  "files": [<file1>, <file2>],
  "category": "verification-document"
}
```

#### Get All Files
```http
GET /api/files?page=1&limit=10&category=food-image&fileType=jpg
Authorization: Bearer <access-token>
```

#### Download File
```http
GET /api/files/{fileId}/download
Authorization: Bearer <access-token>
```

### **File Features:**
- **Secure Upload**: File type validation and size limits
- **Metadata Storage**: Original name, file type, size, upload info
- **Access Control**: Public/private files with user permissions
- **Download Tracking**: Track download count and last access
- **File Verification**: Admin verification for sensitive documents
- **Entity Association**: Link files to users, food items, requests
- **Automatic Cleanup**: Soft delete with permanent deletion option
- **File Statistics**: Usage analytics and storage metrics

## 🍽️ Food Request System

The application includes a comprehensive food request system where receivers can post requests for food and providers get notifications:

### **Food Request ID Format:**
- **Food Requests**: `DGREQST001`, `DGREQST002`, `DGREQST003`...

### **How It Works:**

1. **Receivers Create Requests**: "I need food for 1 person"
2. **Providers Get Notifications**: When they log in, they see new requests
3. **Providers Respond**: Offer food items to fulfill requests
4. **Receivers Accept**: Choose the best provider response
5. **Fulfillment**: Mark as completed when food is received

### **Request Features:**

#### **Request Details:**
- Title and description
- Number of people to feed
- Location and address
- Urgency level (Low, Medium, High, Emergency)
- Needed by date/time
- Dietary restrictions and allergies
- Preferred food categories

#### **Provider Notifications:**
- New requests appear when providers log in
- Push notification system for urgent requests
- Location-based filtering
- Response tracking

### **Food Request API:**

#### Create Food Request (Receiver)
```http
POST /api/food-requests
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "Need food for 1 person",
  "description": "Looking for dinner for one person, preferably vegetarian",
  "numberOfPeople": 1,
  "location": "Andheri West, Mumbai",
  "neededBy": "2024-01-15T20:00:00Z",
  "urgency": "Medium",
  "preferredCategories": ["Main Course"],
  "dietaryRestrictions": {
    "vegetarian": true,
    "vegan": false
  }
}
```

#### Get Active Requests (Provider)
```http
GET /api/food-requests/active?urgency=High&location=Mumbai
Authorization: Bearer <access-token>
```

#### Respond to Request (Provider)
```http
POST /api/food-requests/{requestId}/respond
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "message": "I can provide homemade vegetarian meal",
  "offeredItems": [
    {
      "name": "Vegetable Biryani",
      "quantity": 1,
      "description": "Fresh homemade biryani with vegetables"
    }
  ]
}
```

#### Get New Notifications (Provider)
```http
GET /api/food-requests/provider/new-notifications
Authorization: Bearer <access-token>
```

#### Accept Provider Response (Receiver)
```http
PUT /api/food-requests/{requestId}/accept-provider/{providerId}
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "pickupDetails": {
    "time": "7:00 PM",
    "location": "Building entrance",
    "instructions": "Call when you arrive"
  }
}
```

### **Request Status Flow:**
1. **Active** - Request is open for responses
2. **Fulfilled** - Food has been provided and received
3. **Expired** - Needed by time has passed
4. **Cancelled** - Receiver cancelled the request

### **Urgency Levels:**
- **Low** - General request, no rush
- **Medium** - Standard need
- **High** - Urgent need
- **Emergency** - Critical situation

### **Notification System:**
- Providers see new requests when they log in
- Location-based filtering for relevant requests
- Urgency-based prioritization
- Response tracking to avoid duplicate notifications

### **Request Features:**
- **Smart Matching**: Location and preference-based
- **Response Management**: Multiple providers can respond
- **Pickup Coordination**: Detailed pickup instructions
- **Rating System**: Rate providers after fulfillment
- **Statistics**: Track request success rates
- **Emergency Support**: Special handling for urgent needs

## 🔔 Real-Time Notifications with Socket.io

The application uses Socket.io for instant push notifications and real-time communication:

### **Real-Time Features:**

#### **Instant Notifications:**
- **New Food Requests**: Providers get immediate notifications when receivers post requests
- **Provider Responses**: Receivers get instant alerts when providers respond
- **Request Acceptance**: Providers notified immediately when their offer is accepted
- **Fulfillment Updates**: Both parties notified when request is completed

#### **Connection Management:**
- **User Authentication**: JWT-based Socket.io authentication
- **Location Rooms**: Users automatically join location-based rooms
- **Online Status**: Track which providers are currently online
- **Connection Statistics**: Real-time dashboard of active users

### **Socket.io Events:**

#### **Client Events (Frontend to Backend):**
```javascript
// Connect with authentication
socket.auth = { token: 'your-jwt-token' };
socket.connect();

// Join location room
socket.emit('join_location', 'Mumbai');

// Provider comes online
socket.emit('provider_online');

// Provider goes offline
socket.emit('provider_offline');
```

#### **Server Events (Backend to Frontend):**
```javascript
// New food request notification
socket.on('new_food_request', (data) => {
  console.log('New request:', data.title);
  // Show notification to provider
});

// Provider response notification
socket.on('new_response', (data) => {
  console.log('New response from:', data.providerName);
  // Show notification to receiver
});

// Request accepted notification
socket.on('request_accepted', (data) => {
  console.log('Request accepted by:', data.receiverName);
  // Show notification to provider
});

// Request fulfilled notification
socket.on('request_fulfilled', (data) => {
  console.log('Request completed');
  // Show completion notification
});
```

### **Socket.io API Endpoints:**

#### Get Connection Statistics
```http
GET /api/socket/stats
Authorization: Bearer <access-token>
```

#### Check User Online Status
```http
GET /api/socket/user/{userId}/online
Authorization: Bearer <access-token>
```

#### Get Online Providers in Location
```http
GET /api/socket/location/{location}/providers
Authorization: Bearer <access-token>
```

#### Send Urgent Notification (Receiver)
```http
POST /api/socket/urgent/{location}
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "message": "Emergency food needed urgently!",
  "requestId": "DGREQST001"
}
```

#### Broadcast Announcement (Admin)
```http
POST /api/socket/announcement
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "message": "System maintenance in 30 minutes",
  "userType": "Provider"
}
```

### **Real-Time Workflow:**

1. **Provider Logs In**:
   - Connects to Socket.io with JWT token
   - Joins location room automatically
   - Receives welcome message with connection stats

2. **Receiver Creates Request**:
   - Request saved to database
   - Instant broadcast to all online providers
   - Priority notification to providers in same location

3. **Provider Responds**:
   - Response saved to database
   - Instant notification sent to receiver
   - Real-time update of request status

4. **Receiver Accepts**:
   - Acceptance saved to database
   - Instant notification to selected provider
   - Other providers notified of rejection

5. **Request Fulfilled**:
   - Status updated in database
   - Both parties receive completion notification
   - Statistics updated in real-time

### **Location-Based Notifications:**
- **Smart Routing**: Notifications prioritized by location proximity
- **Room Management**: Automatic joining/leaving of location rooms
- **Fallback Broadcasting**: Urgent requests sent to all providers as backup

### **Connection Features:**
- **Auto-Reconnection**: Automatic reconnection on network issues
- **Heartbeat Monitoring**: Connection health monitoring
- **Graceful Degradation**: Fallback to polling if WebSocket fails
- **CORS Support**: Secure cross-origin communication

## 🔐 Security Features

- **Enhanced JWT Authentication**: Tokens include userId, userType, phoneNumber, and userCode
- **Multi-layered Token Validation**: userCode verification (userId + phoneNumber)
- **OTP Verification**: Secure phone-based authentication
- **Rate Limiting**: API request throttling
- **Input Validation**: Request sanitization and validation
- **CORS Protection**: Secure cross-origin requests
- **Helmet Security**: HTTP security headers

### **Enhanced JWT Token Structure:**
```json
{
  "userId": "DGU01",
  "userType": "Provider",
  "phoneNumber": "9876543210",
  "userCode": "DGU019876543210",
  "type": "access",
  "iat": 1640995200,
  "exp": 1640996100
}
```

**Security Benefits:**
- **userCode Validation**: Additional security layer combining userId + phoneNumber
- **Account Type Binding**: Tokens tied to specific user type (Provider/Receiver)
- **Phone Number Verification**: Token includes verified phone number
- **Tamper Detection**: Invalid userCode immediately invalidates token
- **Multi-Account Support**: Separate tokens for each account type

## 📊 Features by User Type

### Provider Features
- Profile management with business details
- Food item CRUD operations
- Request management (accept/reject)
- Dashboard with statistics
- Rating system

### Receiver Features
- Profile with dietary preferences
- Food browsing and filtering
- Food request functionality
- Request tracking
- Provider rating system

## 🚀 Deployment

1. **Set production environment variables**
2. **Use MongoDB Atlas for database**
3. **Deploy to platforms like:**
   - Heroku
   - Railway
   - DigitalOcean
   - AWS EC2

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Check for issues
npm run lint
```

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support, email support@foodshare.com or create an issue in the repository.
