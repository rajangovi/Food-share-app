// API Configuration for FoodShare Backend
const API_CONFIG = {
  // Development environment
  development: {
    baseURL: 'http://localhost:3001/api',
    timeout: 10000,
  },
  // Production environment
  production: {
    baseURL: 'https://your-backend-domain.com/api',
    timeout: 15000,
  },
  // Staging environment
  staging: {
    baseURL: 'https://staging-api.your-domain.com/api',
    timeout: 12000,
  }
}

// Get current environment
const getEnvironment = () => {
  if (import.meta.env.VITE_NODE_ENV === 'production') return 'production'
  if (import.meta.env.VITE_NODE_ENV === 'staging') return 'staging'
  return 'development'
}

// Current API configuration
const currentConfig = API_CONFIG[getEnvironment()]

// API endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
  },
  
  // User management
  USERS: {
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    DELETE_ACCOUNT: '/users/delete',
  },
  
  // Food management
  FOODS: {
    LIST: '/foods',
    CREATE: '/foods',
    UPDATE: (id) => `/foods/${id}`,
    DELETE: (id) => `/foods/${id}`,
    GET_BY_ID: (id) => `/foods/${id}`,
    GET_BY_PROVIDER: (providerId) => `/foods/provider/${providerId}`,
    SEARCH: '/foods/search',
    AVAILABLE: '/foods/available',
  },
  
  // Food requests
  REQUESTS: {
    CREATE: '/requests',
    LIST: '/requests',
    UPDATE: (id) => `/requests/${id}`,
    DELETE: (id) => `/requests/${id}`,
    BY_PROVIDER: (providerId) => `/requests/provider/${providerId}`,
    BY_RECEIVER: (receiverId) => `/requests/receiver/${receiverId}`,
  },
  
  // History
  HISTORY: {
    USER: '/history/user',
    FOOD: (foodId) => `/history/food/${foodId}`,
  },
  
  // Settings
  SETTINGS: {
    GET: '/settings',
    UPDATE: '/settings',
  }
}

// Base API configuration
export const API_BASE_URL = currentConfig.baseURL
export const API_TIMEOUT = currentConfig.timeout

// Request headers
export const getAuthHeaders = () => {
  const token = localStorage.getItem('foodshare_token')
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  }
}

// API Response status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
}

// Error messages
export const API_ERRORS = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Session expired. Please login again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'Requested resource not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT_ERROR: 'Request timeout. Please try again.',
}

export default {
  API_ENDPOINTS,
  API_BASE_URL,
  API_TIMEOUT,
  getAuthHeaders,
  HTTP_STATUS,
  API_ERRORS,
}
