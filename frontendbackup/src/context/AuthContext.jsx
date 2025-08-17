import React, { createContext, useContext, useState, useEffect } from 'react'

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

  const login = async (phoneNumber, otp, userType) => {
    try {
      // Simulate OTP verification
      if (otp === '123456') {
        const userData = {
          id: Date.now(),
          phoneNumber,
          userType, // 'Provider' or 'Receiver'
          name: '',
          location: '',
          createdAt: new Date().toISOString()
        }
        
        setUser(userData)
        setIsAuthenticated(true)
        localStorage.setItem('foodshare_user', JSON.stringify(userData))
        return { success: true }
      } else {
        return { success: false, error: 'Invalid OTP' }
      }
    } catch (error) {
      return { success: false, error: 'Login failed' }
    }
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('foodshare_user')
    localStorage.removeItem('foodshare_foods')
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
