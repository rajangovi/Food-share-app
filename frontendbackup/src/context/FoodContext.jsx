import React, { createContext, useContext, useState, useEffect } from 'react'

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

  useEffect(() => {
    // Load foods from localStorage
    const savedFoods = localStorage.getItem('foodshare_foods')
    if (savedFoods) {
      setFoods(JSON.parse(savedFoods))
    }

    const savedHistory = localStorage.getItem('foodshare_history')
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory))
    }
  }, [])

  const addFood = (foodData) => {
    const newFood = {
      id: Date.now(),
      ...foodData,
      createdAt: new Date().toISOString(),
      status: 'available'
    }
    
    const updatedFoods = [...foods, newFood]
    setFoods(updatedFoods)
    localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))
    
    return newFood
  }

  const updateFood = (foodId, updates) => {
    const updatedFoods = foods.map(food => 
      food.id === foodId ? { ...food, ...updates } : food
    )
    setFoods(updatedFoods)
    localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))
  }

  const deleteFood = (foodId) => {
    const updatedFoods = foods.filter(food => food.id !== foodId)
    setFoods(updatedFoods)
    localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))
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
    addFood,
    updateFood,
    deleteFood,
    requestFood,
    getAvailableFoods,
    getUserFoods,
    getUserHistory
  }

  return (
    <FoodContext.Provider value={value}>
      {children}
    </FoodContext.Provider>
  )
}
