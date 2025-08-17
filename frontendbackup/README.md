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
3. View and manage your food items in "My Foods"
4. Track requests and history

### Receiver Workflow
1. Browse available food in "Find Food"
2. Use filters to find specific types of food
3. Request food items from providers
4. View your request history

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

3. **Open your browser**
   Navigate to `http://localhost:5173`

## 🎨 Design Features

- **Modern UI/UX** with gradient backgrounds and smooth transitions
- **Responsive design** that works on desktop and mobile
- **Intuitive navigation** with role-based menu items
- **Visual feedback** with status badges and icons
- **Accessibility** considerations with proper contrast and typography

---

**Made with ❤️ for reducing food waste and building stronger communities**
