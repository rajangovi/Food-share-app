// Authentication Service
import apiService, { withErrorHandling } from './apiService.js'
import { API_ENDPOINTS } from '../config/api.js'

class AuthService {
  // Send OTP to phone number
  async sendOTP(phoneNumber) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.AUTH.SEND_OTP, {
        phoneNumber: phoneNumber
      })
      return response
    })
  }

  // Verify OTP and login
  async verifyOTP(phoneNumber, otp, userType) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.AUTH.VERIFY_OTP, {
        phoneNumber,
        otp,
        userType
      })
      
      if (response.success && response.data) {
        // Store authentication data
        const { token, user } = response.data
        localStorage.setItem('foodshare_token', token)
        localStorage.setItem('foodshare_user', JSON.stringify(user))
      }
      
      return response
    })
  }

  // Refresh authentication token
  async refreshToken() {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN)
      
      if (response.success && response.data) {
        const { token } = response.data
        localStorage.setItem('foodshare_token', token)
      }
      
      return response
    })
  }

  // Logout user
  async logout() {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.AUTH.LOGOUT)
      
      // Clear local storage regardless of API response
      localStorage.removeItem('foodshare_token')
      localStorage.removeItem('foodshare_user')
      localStorage.removeItem('foodshare_foods')
      localStorage.removeItem('foodshare_history')
      
      return response
    })
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('foodshare_token')
    const user = localStorage.getItem('foodshare_user')
    return !!(token && user)
  }

  // Get current user data
  getCurrentUser() {
    const userStr = localStorage.getItem('foodshare_user')
    return userStr ? JSON.parse(userStr) : null
  }

  // Get authentication token
  getToken() {
    return localStorage.getItem('foodshare_token')
  }

  // Demo login (for development/testing)
  async demoLogin(phoneNumber, userType) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const demoUser = {
      id: Date.now(),
      phoneNumber,
      userType,
      name: `Demo ${userType}`,
      createdAt: new Date().toISOString()
    }
    
    const demoToken = `demo_token_${Date.now()}`
    
    // Store demo data
    localStorage.setItem('foodshare_token', demoToken)
    localStorage.setItem('foodshare_user', JSON.stringify(demoUser))
    
    return {
      success: true,
      data: {
        token: demoToken,
        user: demoUser
      },
      error: null
    }
  }
}

// Create singleton instance
const authService = new AuthService()

export default authService

// Export individual methods for convenience
export const {
  sendOTP,
  verifyOTP,
  refreshToken,
  logout,
  isAuthenticated,
  getCurrentUser,
  getToken,
  demoLogin
} = authService
