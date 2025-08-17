import React, { createContext, useContext, useState, useEffect } from 'react'
import foodService from '../services/foodService.js'
import { useAuth } from './AuthContext.jsx'

const FoodContext = createContext()

export const useFood = () => {
  const context = useContext(FoodContext)
  if (!context) {
    throw new Error('useFood must be used within a FoodProvider')
  }
  return context
}

export const FoodProvider = ({ children }) => {
  const [foods, setFoods] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  // Load initial data
  useEffect(() => {
    loadFoods()
    loadHistory()
  }, [user])

  const loadFoods = async () => {
    try {
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      let result
      if (isDemoMode) {
        result = await foodService.demoGetFoods()
      } else {
        result = await foodService.getAvailableFoods()
      }

      if (result.success) {
        setFoods(result.data || [])
      }
    } catch (error) {
      console.error('Error loading foods:', error)
      // Fallback to localStorage
      const savedFoods = localStorage.getItem('foodshare_foods')
      if (savedFoods) {
        setFoods(JSON.parse(savedFoods))
      }
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async () => {
    try {
      if (!user) return

      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // Load from localStorage in demo mode
        const savedHistory = localStorage.getItem('foodshare_history')
        if (savedHistory) {
          setHistory(JSON.parse(savedHistory))
        }
      } else {
        const result = await foodService.getUserHistory(user.id)
        if (result.success) {
          setHistory(result.data || [])
        }
      }
    } catch (error) {
      console.error('Error loading history:', error)
    }
  }

  const addFood = async (foodData) => {
    try {
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      let result
      if (isDemoMode) {
        result = await foodService.demoCreateFood(foodData)
      } else {
        result = await foodService.createFood(foodData)
      }

      if (result.success) {
        const newFood = result.data
        setFoods(prev => [...prev, newFood])
        return { success: true, data: newFood }
      } else {
        return { success: false, error: result.error }
      }
    } catch (error) {
      console.error('Error adding food:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const updateFood = async (foodId, updates) => {
    try {
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      let result
      if (isDemoMode) {
        result = await foodService.demoUpdateFood(foodId, updates)
      } else {
        result = await foodService.updateFood(foodId, updates)
      }

      if (result.success) {
        setFoods(prev => prev.map(food =>
          food.id === foodId ? { ...food, ...updates } : food
        ))
        return { success: true, data: result.data }
      } else {
        return { success: false, error: result.error }
      }
    } catch (error) {
      console.error('Error updating food:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const deleteFood = async (foodId) => {
    try {
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      let result
      if (isDemoMode) {
        result = await foodService.demoDeleteFood(foodId)
      } else {
        result = await foodService.deleteFood(foodId)
      }

      if (result.success) {
        setFoods(prev => prev.filter(food => food.id !== foodId))
        return { success: true }
      } else {
        return { success: false, error: result.error }
      }
    } catch (error) {
      console.error('Error deleting food:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const requestFood = (foodId, receiverId, receiverPhone) => {
    const food = foods.find(f => f.id === foodId)
    if (!food) return false

    const request = {
      id: Date.now(),
      foodId,
      foodName: food.name,
      providerId: food.providerId,
      providerPhone: food.providerPhone,
      receiverId,
      receiverPhone,
      requestedAt: new Date().toISOString(),
      status: 'pending'
    }

    const updatedHistory = [...history, request]
    setHistory(updatedHistory)
    localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))

    // Update food status
    updateFood(foodId, { status: 'requested' })
    
    return true
  }

  const getAvailableFoods = () => {
    return foods.filter(food => food.status === 'available')
  }

  const getUserFoods = (userId) => {
    return foods.filter(food => food.providerId === userId)
  }

  const getUserHistory = (userId) => {
    return history.filter(item => 
      item.providerId === userId || item.receiverId === userId
    )
  }

  const value = {
    foods,
    history,
    loading,
    addFood,
    updateFood,
    deleteFood,
    requestFood,
    getAvailableFoods,
    getUserFoods,
    getUserHistory,
    loadFoods,
    loadHistory
  }

  return (
    <FoodContext.Provider value={value}>
      {children}
    </FoodContext.Provider>
  )
}
