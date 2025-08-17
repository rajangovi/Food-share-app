// API Configuration for FoodShare Backend

// Get API configuration from environment variables
const getAPIConfig = () => {
  const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
  const timeout = parseInt(import.meta.env.VITE_API_TIMEOUT) || 10000

  return {
    baseURL,
    timeout
  }
}

// Current API configuration
const currentConfig = getAPIConfig()

// API endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    CHECK_PHONE: '/auth/check-phone',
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
    AVAILABLE: '/foods', // Changed from '/foods/available' to '/foods'
  },
  
  // Food requests
  REQUESTS: {
    CREATE: '/requests',
    LIST: '/requests',
    UPDATE: (id) => `/requests/${id}`,
    DELETE: (id) => `/requests/${id}`,
    BY_PROVIDER: (providerId) => `/requests/provider/${providerId}`,
    BY_RECEIVER: (receiverId) => `/requests/receiver/${receiverId}`,
    BY_STATUS: (status) => `/requests/status/${status}`,
    FULFILL: (id) => `/requests/${id}/fulfill`,
    CANCEL: (id) => `/requests/${id}/cancel`,
  },

  // Food acceptances
  ACCEPTANCES: {
    CREATE: '/acceptances',
    LIST: '/acceptances',
    UPDATE: (id) => `/acceptances/${id}`,
    DELETE: (id) => `/acceptances/${id}`,
    BY_PROVIDER: (providerId) => `/acceptances/provider/${providerId}`,
    BY_RECEIVER: (receiverId) => `/acceptances/receiver/${receiverId}`,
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
  const headers = {
    'Content-Type': 'application/json',
  }

  // Only add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return headers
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
