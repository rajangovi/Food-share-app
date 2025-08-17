// Authentication Service
import apiService, { withErrorHandling } from './apiService.js'
import { API_ENDPOINTS } from '../config/api.js'

class AuthService {
  // Check if phone number already exists
  async checkPhone(phoneNumber) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.AUTH.CHECK_PHONE, {
        phoneNumber: phoneNumber
      })
      return response
    })
  }

  // Send OTP to phone number
  async sendOTP(phoneNumber, userType = 'Provider', purpose = 'registration') {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.AUTH.SEND_OTP, {
        phoneNumber: phoneNumber,
        purpose: purpose,
        userType: userType
      })
      return response
    })
  }

  // Verify OTP and login
  async verifyOTP(phoneNumber, otp, userType, purpose = 'login', profileData = null) {
    return withErrorHandling(async () => {
      const requestData = {
        phoneNumber,
        otp,
        userType,
        purpose
      }

      // Add profile data if provided (for registration)
      if (profileData && purpose === 'registration') {
        requestData.profileData = profileData
      }

      const response = await apiService.post(API_ENDPOINTS.AUTH.VERIFY_OTP, requestData)
      
      if (response.success && response.data) {
        // Store authentication data - handle both token formats
        const token = response.data.tokens?.accessToken || response.data.token
        const user = response.data.user || response.data

        if (token && user) {
          localStorage.setItem('foodshare_token', token)
          localStorage.setItem('foodshare_user', JSON.stringify(user))
        }
      }
      
      return response
    })
  }

  // Refresh authentication token
  async refreshToken() {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN)
      
      if (response.success && response.data) {
        const token = response.data.tokens?.accessToken || response.data.token
        if (token) {
          localStorage.setItem('foodshare_token', token)
        }
      }
      
      return response
    })
  }

  // Logout user
  async logout() {
    try {
      // Try to call logout API, but don't fail if it doesn't work
      // Use a direct fetch to avoid triggering auth error handlers
      const token = localStorage.getItem('foodshare_token')
      if (token) {
        await fetch(`${import.meta.env.VITE_API_BASE_URL}${API_ENDPOINTS.AUTH.LOGOUT}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      }
    } catch (error) {
      // If logout API fails (e.g., token expired), that's okay
      // We still want to clear local storage and log the user out
      console.log('Logout API call failed (this is normal for expired tokens):', error.message)
    }

    // Always clear local storage regardless of API response
    localStorage.removeItem('foodshare_token')
    localStorage.removeItem('foodshare_user')
    localStorage.removeItem('foodshare_foods')
    localStorage.removeItem('foodshare_history')

    return { success: true, message: 'Logged out successfully' }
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
