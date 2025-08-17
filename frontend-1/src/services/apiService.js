// API Service for making HTTP requests
import { API_BASE_URL, API_TIMEOUT, getAuthHeaders, HTTP_STATUS, API_ERRORS } from '../config/api.js'

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL
    this.timeout = API_TIMEOUT
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const config = {
      method: 'GET',
      headers: getAuthHeaders(),
      timeout: this.timeout,
      ...options,
    }

    // Add body for POST/PUT requests
    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body)
    }

    try {
      console.log(`🌐 API Request: ${config.method} ${url}`)
      
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.timeout)
      
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      })
      
      clearTimeout(timeoutId)
      
      console.log(`📡 API Response: ${response.status} ${response.statusText}`)
      
      // Handle different response types
      if (response.status === HTTP_STATUS.NO_CONTENT) {
        return { success: true, data: null }
      }
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.message || this.getErrorMessage(response.status))
      }
      
      return { success: true, data }
      
    } catch (error) {
      console.error(`❌ API Error: ${error.message}`)
      
      if (error.name === 'AbortError') {
        throw new Error(API_ERRORS.TIMEOUT_ERROR)
      }
      
      if (!navigator.onLine) {
        throw new Error(API_ERRORS.NETWORK_ERROR)
      }
      
      throw error
    }
  }

  // GET request
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString()
    const url = queryString ? `${endpoint}?${queryString}` : endpoint
    
    return this.request(url, { method: 'GET' })
  }

  // POST request
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: data,
    })
  }

  // PUT request
  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: data,
    })
  }

  // PATCH request
  async patch(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: data,
    })
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' })
  }

  // Upload file
  async upload(endpoint, formData) {
    const headers = { ...getAuthHeaders() }
    delete headers['Content-Type'] // Let browser set it for FormData
    
    return this.request(endpoint, {
      method: 'POST',
      headers,
      body: formData,
    })
  }

  // Get error message based on status code
  getErrorMessage(status) {
    switch (status) {
      case HTTP_STATUS.BAD_REQUEST:
        return API_ERRORS.VALIDATION_ERROR
      case HTTP_STATUS.UNAUTHORIZED:
        return API_ERRORS.UNAUTHORIZED
      case HTTP_STATUS.FORBIDDEN:
        return API_ERRORS.FORBIDDEN
      case HTTP_STATUS.NOT_FOUND:
        return API_ERRORS.NOT_FOUND
      case HTTP_STATUS.INTERNAL_SERVER_ERROR:
        return API_ERRORS.SERVER_ERROR
      default:
        return API_ERRORS.SERVER_ERROR
    }
  }

  // Handle authentication errors
  handleAuthError() {
    localStorage.removeItem('foodshare_token')
    localStorage.removeItem('foodshare_user')
    window.location.href = '/login'
  }
}

// Create singleton instance
const apiService = new ApiService()

// Add response interceptor for auth errors
const originalRequest = apiService.request.bind(apiService)
apiService.request = async function(endpoint, options = {}) {
  try {
    return await originalRequest(endpoint, options)
  } catch (error) {
    if (error.message === API_ERRORS.UNAUTHORIZED) {
      this.handleAuthError()
    }
    throw error
  }
}

export default apiService

// Utility functions for common API patterns
export const withErrorHandling = async (apiCall, fallbackData = null) => {
  try {
    const result = await apiCall()
    return { success: true, data: result.data, error: null }
  } catch (error) {
    console.error('API Error:', error.message)
    return { success: false, data: fallbackData, error: error.message }
  }
}

export const withLoading = (setLoading) => (apiCall) => async (...args) => {
  setLoading(true)
  try {
    const result = await apiCall(...args)
    return result
  } finally {
    setLoading(false)
  }
}
