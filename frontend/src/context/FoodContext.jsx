import { createContext, useContext, useState, useEffect } from 'react'
import foodService from '../services/foodService.js'
import { useAuth } from './AuthContext.jsx'
import { initializeSampleData } from '../utils/sampleData'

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

  // Load initial data when user is authenticated or in demo mode
  useEffect(() => {
    console.log('FoodContext useEffect - user:', user)

    // Initialize sample data in demo mode
    const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'
    if (isDemoMode) {
      initializeSampleData()
    }

    if (user || isDemoMode) {
      console.log('Loading foods for user:', user?.id || user?.userId || 'demo mode')
      loadFoods()
      if (user) {
        loadHistory()
      }
    } else {
      console.log('No user and not demo mode, not loading foods')
    }
  }, [user])

  const loadFoods = async () => {
    try {
      console.log('loadFoods called')
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'
      console.log('Demo mode:', isDemoMode)

      // Don't load foods if no user is authenticated and not in demo mode
      if (!user && !isDemoMode) {
        console.log('No user and not demo mode, not loading foods')
        setFoods([])
        return
      }

      let result
      if (isDemoMode) {
        console.log('Using demo mode')
        result = await foodService.demoGetFoods()
      } else {
        console.log('Using real API')
        // Load all foods - both available foods and user's own foods
        // This allows both providers and receivers to see relevant data
        result = await foodService.getAvailableFoods()
      }

      console.log('API result:', result)
      if (result.success) {
        console.log('Setting foods:', result.data)
        console.log('Foods count:', result.data?.length || 0)
        result.data?.forEach((food, index) => {
          console.log(`API Food ${index + 1}:`, {
            id: food.id,
            name: food.name,
            providerId: food.providerId,
            providerIdType: typeof food.providerId
          })
        })
        setFoods(result.data || [])
      } else {
        console.log('API failed:', result.error)
      }
    } catch (error) {
      console.error('Error loading foods:', error)
      // Fallback to localStorage in demo mode or if user exists
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'
      if (isDemoMode || user) {
        const savedFoods = localStorage.getItem('foodshare_foods')
        if (savedFoods) {
          console.log('Loading foods from localStorage fallback')
          setFoods(JSON.parse(savedFoods))
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const loadProviderFoods = async (providerId) => {
    try {
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // In demo mode, filter from localStorage
        const savedFoods = localStorage.getItem('foodshare_foods')
        if (savedFoods) {
          const allFoods = JSON.parse(savedFoods)
          const providerFoods = allFoods.filter(food => food.providerId === providerId)
          setFoods(providerFoods)
        }
      } else {
        const result = await foodService.getFoodsByProvider(providerId)
        if (result.success) {
          setFoods(result.data || [])
        }
      }
    } catch (error) {
      console.error('Error loading provider foods:', error)
      setFoods([])
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async () => {
    try {
      if (!user) {
        setHistory([])
        return
      }

      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // Load from localStorage in demo mode
        const savedHistory = localStorage.getItem('foodshare_history')
        if (savedHistory) {
          const parsedHistory = JSON.parse(savedHistory)
          setHistory(Array.isArray(parsedHistory) ? parsedHistory : [])
        } else {
          setHistory([])
        }
      } else {
        const result = await foodService.getUserHistory(user.id)
        if (result.success) {
          const historyData = result.data || []
          setHistory(Array.isArray(historyData) ? historyData : [])
        }
      }
    } catch (error) {
      console.error('Error loading history:', error)
      setHistory([])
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
      console.log('FoodContext - updateFood called:', { foodId, updates })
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
          food.id === foodId ? { ...food, ...updates, updatedAt: new Date().toISOString() } : food
        ))

        // If status is being updated to "Delivered", add to history
        if (updates.status === 'Delivered') {
          const updatedFood = foods.find(food => food.id === foodId)
          if (updatedFood) {
            const deliveryHistoryItem = {
              id: `delivery-${foodId}-${Date.now()}`,
              foodId: foodId,
              foodName: updatedFood.name,
              providerId: updatedFood.providerId,
              providerName: updatedFood.providerName,
              providerPhone: updatedFood.providerPhone,
              deliveredAt: new Date().toISOString(),
              status: 'Delivered',
              type: 'delivery'
            }

            const currentHistory = Array.isArray(history) ? history : []
            const updatedHistory = [...currentHistory, deliveryHistoryItem]
            setHistory(updatedHistory)
            localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))
          }
        }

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

  const acceptFood = (foodId, receiverId, receiverPhone, acceptData = {}) => {
    const food = foods.find(f => f.id === foodId)
    if (!food) return false

    const acceptance = {
      id: Date.now(),
      foodId,
      foodName: food.name,
      providerId: food.providerId,
      providerPhone: food.providerPhone,
      receiverId,
      receiverPhone,
      acceptedAt: new Date().toISOString(),
      status: 'Accepted',
      // Additional acceptance details
      servings: acceptData.servings || 1,
      pickupTime: acceptData.pickupTime || null,
      notes: acceptData.notes || '',
      urgency: acceptData.urgency || 'normal'
    }

    const currentHistory = Array.isArray(history) ? history : []
    const updatedHistory = [...currentHistory, acceptance]
    setHistory(updatedHistory)
    localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))

    // Update food status to 'Accepted' (will be changed to 'Picked' then 'Delivered' by provider)
    updateFood(foodId, {
      status: 'Accepted'
    })

    return true
  }

  const getAvailableFoods = () => {
    return foods.filter(food =>
      food.status === 'available' || food.status === 'Available'
    )
  }

  const getUserFoods = (userId) => {
    return foods.filter(food => {
      // Handle both simple string providerId and complex object structure
      if (typeof food.providerId === 'string') {
        return food.providerId === userId
      } else if (food.providerId && typeof food.providerId === 'object') {
        // Handle nested structure from backend: providerId.userId.id or providerId.userId._id
        return food.providerId.userId?.id === userId ||
               food.providerId.userId?._id === userId ||
               food.providerId.id === userId ||
               food.providerId._id === userId
      }
      return false
    })
  }

  const getUserHistory = (userId) => {
    return history.filter(item =>
      item.providerId === userId || item.receiverId === userId || item.requesterId === userId
    )
  }

  const addFoodRequest = async (requestData) => {
    try {
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      let result
      if (isDemoMode) {
        // Demo mode - just save to localStorage
        console.log('FoodContext - Demo mode: saving food request locally')
        const currentHistory = Array.isArray(history) ? history : []
        const updatedHistory = [...currentHistory, requestData]
        setHistory(updatedHistory)
        localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))
        result = { success: true, data: requestData }
      } else {
        // Production mode - call backend API
        console.log('FoodContext - Production mode: calling backend API')
        result = await foodService.createFoodRequest(requestData)

        if (result.success) {
          // Also save to local history for immediate UI update
          const currentHistory = Array.isArray(history) ? history : []
          const updatedHistory = [...currentHistory, result.data || requestData]
          setHistory(updatedHistory)
          localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))
        }
      }

      return result
    } catch (error) {
      console.error('Error creating food request:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const getFoodRequests = () => {
    return history.filter(item =>
      item.type === 'request' &&
      item.status === 'Requested'
    )
  }

  const makeAvailableForRequest = async (requestId, foodData) => {
    try {
      setLoading(true)

      // Find the request
      const request = history.find(item => item.id === requestId)
      if (!request) {
        return { success: false, error: 'Request not found' }
      }

      // Check if request is still valid
      if (request.status !== 'Requested') {
        return { success: false, error: 'Request is no longer available' }
      }

      // Create food item that fulfills the request
      const newFood = {
        ...foodData,
        id: `food-${Date.now()}`,
        providerId: user?.id || user?.userId,
        providerPhone: user?.phoneNumber,
        providerName: user?.name || 'Anonymous',
        status: 'Available',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        // Link to the original request
        requestId: requestId,
        requesterId: request.requesterId,
        requesterName: request.requesterName,
        requesterPhone: request.requesterPhone,
        fulfillsRequest: true,
        // Additional fulfillment metadata
        fulfillmentDate: new Date().toISOString(),
        providerId: user?.id || user?.userId,
        providerName: user?.name || 'Anonymous'
      }

      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (!isDemoMode) {
        // In production mode, call backend API
        const result = await foodService.createFood(newFood)
        if (!result.success) {
          return { success: false, error: result.error || 'Failed to create food item' }
        }
        newFood.id = result.data?.id || newFood.id
      }

      // Add the food item to local state
      const currentFoods = Array.isArray(foods) ? foods : []
      const updatedFoods = [...currentFoods, newFood]
      setFoods(updatedFoods)
      localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))

      // Update request status to 'Fulfilled' (provider has made food available)
      const currentHistory = Array.isArray(history) ? history : []
      const updatedHistory = currentHistory.map(item =>
        item.id === requestId
          ? {
              ...item,
              status: 'Fulfilled',
              availableFoodId: newFood.id,
              fulfilledAt: new Date().toISOString(),
              fulfilledBy: user?.id || user?.userId,
              fulfillerName: user?.name || 'Anonymous'
            }
          : item
      )
      setHistory(updatedHistory)
      localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))

      return { success: true, data: newFood }
    } catch (error) {
      console.error('Error fulfilling request:', error)
      return { success: false, error: error.message || 'Failed to fulfill request' }
    } finally {
      setLoading(false)
    }
  }

  const getRequestFulfillmentFoods = () => {
    return foods.filter(food => food.fulfillsRequest === true)
  }

  // Get requests by status
  const getRequestsByStatus = async (status) => {
    try {
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // Demo mode - filter from local history
        return history.filter(item =>
          item.type === 'request' &&
          item.status === status
        )
      } else {
        // Production mode - call backend API
        const result = await foodService.getRequestsByStatus(status)
        return result.success ? result.data : []
      }
    } catch (error) {
      console.error('Error getting requests by status:', error)
      return []
    }
  }

  // Get requests for a specific provider (requests they can fulfill)
  const getAvailableRequestsForProvider = async (providerId) => {
    try {
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // Demo mode - filter from local history
        return history.filter(item =>
          item.type === 'request' &&
          item.status === 'Requested' &&
          item.requesterId !== providerId // Don't show own requests
        )
      } else {
        // Production mode - call backend API
        const result = await foodService.getAvailableRequestsForProvider(providerId)
        return result.success ? result.data : []
      }
    } catch (error) {
      console.error('Error getting available requests for provider:', error)
      return []
    }
  }

  // Get fulfilled requests by provider
  const getFulfilledRequestsByProvider = async (providerId) => {
    try {
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // Demo mode - filter from local history
        return history.filter(item =>
          item.type === 'request' &&
          item.status === 'Fulfilled' &&
          item.fulfilledBy === providerId
        )
      } else {
        // Production mode - call backend API
        const result = await foodService.getFulfilledRequestsByProvider(providerId)
        return result.success ? result.data : []
      }
    } catch (error) {
      console.error('Error getting fulfilled requests by provider:', error)
      return []
    }
  }

  // Update request status
  const updateRequestStatus = async (requestId, newStatus, additionalData = {}) => {
    try {
      setLoading(true)

      const currentHistory = Array.isArray(history) ? history : []
      const updatedHistory = currentHistory.map(item =>
        item.id === requestId
          ? {
              ...item,
              status: newStatus,
              updatedAt: new Date().toISOString(),
              ...additionalData
            }
          : item
      )

      setHistory(updatedHistory)
      localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))

      return { success: true }
    } catch (error) {
      console.error('Error updating request status:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  // Cancel a request
  const cancelRequest = async (requestId, reason = '') => {
    try {
      setLoading(true)
      const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'

      if (isDemoMode) {
        // Demo mode - update local state
        return updateRequestStatus(requestId, 'Cancelled', {
          cancelledAt: new Date().toISOString(),
          cancellationReason: reason
        })
      } else {
        // Production mode - call backend API
        const result = await foodService.cancelRequest(requestId, reason)

        if (result.success) {
          // Update local state as well
          const currentHistory = Array.isArray(history) ? history : []
          const updatedHistory = currentHistory.map(item =>
            item.id === requestId
              ? {
                  ...item,
                  status: 'Cancelled',
                  cancelledAt: new Date().toISOString(),
                  cancellationReason: reason,
                  updatedAt: new Date().toISOString()
                }
              : item
          )

          setHistory(updatedHistory)
          localStorage.setItem('foodshare_history', JSON.stringify(updatedHistory))
        }

        return result
      }
    } catch (error) {
      console.error('Error cancelling request:', error)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const value = {
    foods,
    history,
    loading,
    addFood,
    updateFood,
    deleteFood,
    acceptFood,
    addFoodRequest,
    getFoodRequests,
    makeAvailableForRequest,
    getRequestFulfillmentFoods,
    getAvailableFoods,
    getUserFoods,
    getUserHistory,
    loadFoods,
    loadProviderFoods,
    loadHistory,
    // New request management functions
    getRequestsByStatus,
    getAvailableRequestsForProvider,
    getFulfilledRequestsByProvider,
    updateRequestStatus,
    cancelRequest
  }

  return (
    <FoodContext.Provider value={value}>
      {children}
    </FoodContext.Provider>
  )
}
