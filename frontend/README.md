# 🍽️ FoodShare - Share Food, Reduce Waste

A React-based food sharing application that connects food providers (home cooks and restaurants) with receivers to reduce food waste and help the community.

## ✨ Features

### 🔐 Authentication
- **OTP-based login** with phone number verification
- **User type selection**: Provider or Receiver
- **Secure session management** with localStorage

### 👨‍🍳 Provider Features
- **Add food items** with comprehensive details:
  - Food name and description
  - Category selection (Main Course, Snacks, Desserts, etc.)
  - Quantity (number of servings)
  - Availability hours
  - Location information
  - Provider type (Home Cook or Hotel/Restaurant)
  - Pricing options (Free or Paid)
- **Manage food listings** (view, edit, delete)
- **Track food requests** and history

### 🤝 Receiver Features
- **Browse available food** with advanced filtering:
  - Search by food name or description
  - Filter by category, pricing, and provider type
- **Request food items** from providers
- **View request history** and status

### 📱 Dashboard & Navigation
- **Responsive sidebar navigation** with user-specific menu items
- **Profile management** with editable user information
- **Settings page** with preferences and account management
- **Transaction history** tracking all food sharing activities
- **Modern UI** with gradient designs and smooth animations

### 🗺️ Mapbox Integration
- **Interactive location picker** for food providers
- **Visual food location display** on interactive maps
- **Current location detection** with GPS
- **Distance-based food filtering** and sorting
- **Map/List view toggle** for food browsing
- **Address geocoding** and reverse geocoding
- **Custom map markers** for different food types
- **Smooth map interactions** with modern design

## 🛠️ Technology Stack

- **Frontend**: React 19.1.0
- **Routing**: React Router DOM 7.6.2
- **State Management**: React Context API
- **Build Tool**: Vite 6.3.5
- **Styling**: CSS3 with modern features
- **Storage**: localStorage for data persistence

## 🎯 Demo Usage

### Login Process
1. Enter any 10-digit phone number
2. Use OTP: `123456` (demo OTP)
3. Select user type: **Provider** or **Receiver**

### Provider Workflow
1. Navigate to "Add Food" to create new food listings
2. Fill in food details including pricing and availability
3. **Select location visually** using the interactive map or GPS
4. View and manage your food items in "My Foods"
5. Track requests and history

### Receiver Workflow
1. Browse available food in "Find Food" (List or Map view)
2. Use filters to find specific types of food
3. **View food locations on interactive map** with distance info
4. Request food items from providers
5. View your request history

## 🚀 Getting Started

### Prerequisites
- Node.js 18.0.0 or higher
- npm or yarn package manager

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Set up Mapbox (Optional)**
   ```bash
   # Copy environment template
   cp .env.example .env

   # Add your Mapbox access token to .env

   ```
   See [MAPBOX_SETUP.md](./MAPBOX_SETUP.md) for detailed setup instructions.

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 🔗 Backend Connection

### Current Mode: Demo Mode ✨
The app currently runs in **demo mode** using localStorage for data persistence. No backend required!

### Connect to Real Backend 🚀
To connect to a real backend API:

1. **Set up your backend** (see [BACKEND_SETUP.md](./BACKEND_SETUP.md))
2. **Update environment variables:**
   ```env
   VITE_ENABLE_DEMO_MODE=false
   VITE_API_BASE_URL=http://localhost:3001/api
   ```
3. **Test connection** using the API Test component in Settings → API Test

### Supported Backends
- **Node.js/Express** with MongoDB/PostgreSQL
- **Supabase** (recommended for quick setup)
- **Firebase** with Firestore
- **Custom REST API**

See [BACKEND_SETUP.md](./BACKEND_SETUP.md) for detailed setup instructions.

## 🎨 Design Features

- **Modern UI/UX** with gradient backgrounds and smooth transitions
- **Fully responsive design** optimized for mobile, tablet, and desktop
- **Mobile-first approach** with touch-friendly interfaces
- **Hamburger menu** for mobile navigation with smooth slide animations
- **Adaptive layouts** that scale beautifully across all screen sizes
- **Touch-optimized buttons** with minimum 44px touch targets
- **iOS/Android compatibility** with proper input handling
- **Intuitive navigation** with role-based menu items
- **Visual feedback** with status badges and icons
- **Accessibility** considerations with proper contrast and typography
- **Smooth scrolling** and momentum scrolling support

---

**Made with ❤️ for reducing food waste and building stronger communities**
