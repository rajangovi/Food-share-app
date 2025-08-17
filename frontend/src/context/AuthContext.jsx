import React, { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/authService.js'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('foodshare_user')
    const savedToken = localStorage.getItem('foodshare_token')

    if (savedUser && savedToken) {
      const userData = JSON.parse(savedUser)
      setUser(userData)
      setIsAuthenticated(true)
    } else {
      // In demo mode, auto-create a demo user for testing
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'
      if (isDemoMode) {
        const demoUser = {
          id: 'demo-receiver-456',
          phoneNumber: '9999999999',
          userType: 'Receiver',
          name: 'Demo Receiver',
          createdAt: new Date().toISOString()
        }
        const demoToken = 'demo_token_123'

        setUser(demoUser)
        setIsAuthenticated(true)
        localStorage.setItem('foodshare_user', JSON.stringify(demoUser))
        localStorage.setItem('foodshare_token', demoToken)
      } else {
        // Clear any partial data if either is missing
        localStorage.removeItem('foodshare_user')
        localStorage.removeItem('foodshare_token')
      }
    }
    setLoading(false)
  }, [])

  const checkPhone = async (phoneNumber) => {
    try {
      // Check if demo mode is enabled
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // In demo mode, simulate phone check
        return { success: true, data: { exists: false } }
      }

      // Use real API service
      const result = await authService.checkPhone(phoneNumber)
      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const sendOTP = async (phoneNumber, userType = 'Provider', purpose = 'registration') => {
    try {
      // Check if demo mode is enabled
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // In demo mode, just return success
        return { success: true, message: 'Demo OTP sent successfully' }
      }

      // Use real API service
      const result = await authService.sendOTP(phoneNumber, userType, purpose)
      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const login = async (phoneNumber, otp, userType, purpose = 'login', profileData = null) => {
    try {
      setLoading(true)

      // Check if demo mode is enabled
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      let result
      if (isDemoMode) {
        // Use demo login
        result = await authService.demoLogin(phoneNumber, userType)
      } else {
        // Use real API service
        result = await authService.verifyOTP(phoneNumber, otp, userType, purpose, profileData)
      }

      if (result.success) {
        // Handle both token formats from backend
        const user = result.data.user || result.data
        const token = result.data.tokens?.accessToken || result.data.token

        if (user && token) {
          setUser(user)
          setIsAuthenticated(true)

          // Save to localStorage
          localStorage.setItem('foodshare_user', JSON.stringify(user))
          localStorage.setItem('foodshare_token', token)

          return { success: true }
        } else {
          return { success: false, error: 'Invalid authentication response' }
        }
      } else {
        return { success: false, error: result.error }
      }
    } catch (error) {
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      // Call API logout if not in demo mode
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (!isDemoMode) {
        await authService.logout()
      } else {
        // Clear local storage for demo mode
        localStorage.removeItem('foodshare_token')
        localStorage.removeItem('foodshare_user')
        localStorage.removeItem('foodshare_foods')
        localStorage.removeItem('foodshare_history')
      }

      setUser(null)
      setIsAuthenticated(false)
    } catch (error) {
      console.log('Logout completed (API call may have failed due to expired token, but this is normal):', error.message)
      // Clear local state even if API call fails
      setUser(null)
      setIsAuthenticated(false)
    }
  }

  const updateProfile = (profileData) => {
    const updatedUser = { ...user, ...profileData }
    setUser(updatedUser)
    localStorage.setItem('foodshare_user', JSON.stringify(updatedUser))
  }

  const value = {
    user,
    isAuthenticated,
    loading,
    checkPhone,
    sendOTP,
    login,
    logout,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
