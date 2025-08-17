# 🚀 FoodShare Backend Connection Setup

This guide will help you connect your FoodShare frontend to a backend API.

## 📋 What's Been Set Up

### ✅ Frontend API Integration
- **API Configuration** (`src/config/api.js`) - Environment-based API settings
- **API Service** (`src/services/apiService.js`) - HTTP client with error handling
- **Auth Service** (`src/services/authService.js`) - Authentication methods
- **Food Service** (`src/services/foodService.js`) - Food management methods
- **Custom Hooks** (`src/hooks/useApi.js`) - React hooks for API calls
- **Environment Variables** (`.env`) - Configuration settings

### 🎯 API Endpoints Configured

#### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP and login
- `POST /api/auth/logout` - Logout user

#### Food Management
- `GET /api/foods/available` - Get available foods
- `POST /api/foods` - Create new food item
- `PUT /api/foods/:id` - Update food item
- `DELETE /api/foods/:id` - Delete food item

#### Requests
- `POST /api/requests` - Create food request
- `GET /api/requests/provider/:id` - Get provider's requests
- `GET /api/requests/receiver/:id` - Get receiver's requests

## 🔧 Backend Setup Options

### Option 1: Node.js/Express Backend

1. **Create backend directory:**
   ```bash
   mkdir foodshare-backend
   cd foodshare-backend
   npm init -y
   ```

2. **Install dependencies:**
   ```bash
   npm install express cors helmet morgan dotenv
   npm install jsonwebtoken bcryptjs
   npm install mongoose # for MongoDB
   # OR
   npm install pg sequelize # for PostgreSQL
   ```

3. **Basic server setup:**
   ```javascript
   // server.js
   const express = require('express')
   const cors = require('cors')
   const helmet = require('helmet')
   
   const app = express()
   const PORT = process.env.PORT || 3001
   
   // Middleware
   app.use(helmet())
   app.use(cors({
     origin: 'http://localhost:5173', // Your frontend URL
     credentials: true
   }))
   app.use(express.json())
   
   // Health check
   app.get('/health', (req, res) => {
     res.json({ status: 'OK', timestamp: new Date().toISOString() })
   })
   
   // API routes
   app.use('/api/auth', require('./routes/auth'))
   app.use('/api/foods', require('./routes/foods'))
   app.use('/api/requests', require('./routes/requests'))
   
   app.listen(PORT, () => {
     console.log(`🚀 Server running on port ${PORT}`)
   })
   ```

### Option 2: Supabase (Recommended for Quick Setup)

1. **Create Supabase project:**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Get your API URL and anon key

2. **Update environment variables:**
   ```env
   VITE_API_BASE_URL=https://your-project.supabase.co/rest/v1
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Install Supabase client:**
   ```bash
   npm install @supabase/supabase-js
   ```

### Option 3: Firebase

1. **Create Firebase project:**
   - Go to [firebase.google.com](https://firebase.google.com)
   - Create new project
   - Enable Firestore and Authentication

2. **Install Firebase:**
   ```bash
   npm install firebase
   ```

## 🔄 Switching Between Demo and Live Mode

### Demo Mode (Current)
```env
VITE_ENABLE_DEMO_MODE=true
```
- Uses localStorage for data persistence
- No real backend required
- Perfect for development and testing

### Live Mode
```env
VITE_ENABLE_DEMO_MODE=false
VITE_API_BASE_URL=http://localhost:3001/api
```
- Connects to real backend
- Persistent data storage
- Production ready

## 🧪 Testing Backend Connection

1. **Add API Test Component to your app:**
   ```jsx
   // In your Dashboard or Settings component
   import ApiTest from '../Debug/ApiTest'
   
   // Add this to test API connectivity
   <ApiTest />
   ```

2. **Run connection tests:**
   - Open the API Test component
   - Click "Run All Tests"
   - Check results for connectivity issues

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  phone_number VARCHAR(15) UNIQUE NOT NULL,
  user_type VARCHAR(10) NOT NULL, -- 'Provider' or 'Receiver'
  name VARCHAR(100),
  location TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Foods Table
```sql
CREATE TABLE foods (
  id SERIAL PRIMARY KEY,
  provider_id INTEGER REFERENCES users(id),
  name VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  quantity INTEGER,
  pricing VARCHAR(20), -- 'Free' or 'Paid'
  price DECIMAL(10,2),
  availability_start TIME,
  availability_end TIME,
  location TEXT,
  status VARCHAR(20) DEFAULT 'available',
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Requests Table
```sql
CREATE TABLE requests (
  id SERIAL PRIMARY KEY,
  food_id INTEGER REFERENCES foods(id),
  provider_id INTEGER REFERENCES users(id),
  receiver_id INTEGER REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'pending',
  requested_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## 🔐 Authentication Flow

1. **Send OTP:** `POST /api/auth/send-otp`
2. **Verify OTP:** `POST /api/auth/verify-otp`
3. **Store JWT token** in localStorage
4. **Include token** in Authorization header for protected routes

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy dist folder
```

### Backend Options
- **Heroku:** Easy deployment with Git
- **Railway:** Modern platform with automatic deployments
- **DigitalOcean App Platform:** Scalable with database options
- **AWS/GCP/Azure:** Enterprise solutions

## 🔧 Environment Variables

Update your `.env` file based on your backend choice:

```env
# For custom backend
VITE_API_BASE_URL=http://localhost:3001/api

# For Supabase
VITE_API_BASE_URL=https://your-project.supabase.co/rest/v1
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# For Firebase
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_PROJECT_ID=your-project-id
```

## 📞 Need Help?

1. **Check the API Test component** for connection issues
2. **Review browser console** for error messages
3. **Verify environment variables** are correctly set
4. **Test with demo mode first** to ensure frontend works
5. **Check CORS settings** on your backend

## 🎯 Next Steps

1. Choose your backend option
2. Set up the backend server
3. Update environment variables
4. Test connection with API Test component
5. Switch from demo mode to live mode
6. Deploy to production

Your frontend is ready to connect to any backend! 🚀
