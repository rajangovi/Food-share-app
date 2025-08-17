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
    if (savedUser) {
      const userData = JSON.parse(savedUser)
      setUser(userData)
      setIsAuthenticated(true)
    }
    setLoading(false)
  }, [])

  const sendOTP = async (phoneNumber) => {
    try {
      // Check if demo mode is enabled
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // In demo mode, just return success
        return { success: true, message: 'Demo OTP sent successfully' }
      }

      // Use real API service
      const result = await authService.sendOTP(phoneNumber)
      return result
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const login = async (phoneNumber, otp, userType) => {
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
        result = await authService.verifyOTP(phoneNumber, otp, userType)
      }

      if (result.success) {
        setUser(result.data.user)
        setIsAuthenticated(true)
        return { success: true }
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
      console.error('Logout error:', error)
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
