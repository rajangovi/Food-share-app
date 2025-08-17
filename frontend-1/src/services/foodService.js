// Food Service for managing food items
import apiService, { withErrorHandling } from './apiService.js'
import { API_ENDPOINTS } from '../config/api.js'

class FoodService {
  // Get all available foods
  async getAvailableFoods(filters = {}) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.FOODS.AVAILABLE, filters)
      return response
    }, [])
  }

  // Get foods by provider
  async getFoodsByProvider(providerId) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.FOODS.GET_BY_PROVIDER(providerId))
      return response
    }, [])
  }

  // Get food by ID
  async getFoodById(foodId) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.FOODS.GET_BY_ID(foodId))
      return response
    })
  }

  // Create new food item
  async createFood(foodData) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.FOODS.CREATE, foodData)
      return response
    })
  }

  // Update food item
  async updateFood(foodId, updateData) {
    return withErrorHandling(async () => {
      const response = await apiService.put(API_ENDPOINTS.FOODS.UPDATE(foodId), updateData)
      return response
    })
  }

  // Delete food item
  async deleteFood(foodId) {
    return withErrorHandling(async () => {
      const response = await apiService.delete(API_ENDPOINTS.FOODS.DELETE(foodId))
      return response
    })
  }

  // Search foods
  async searchFoods(searchQuery, filters = {}) {
    return withErrorHandling(async () => {
      const params = { q: searchQuery, ...filters }
      const response = await apiService.get(API_ENDPOINTS.FOODS.SEARCH, params)
      return response
    }, [])
  }

  // Request food item
  async requestFood(foodId, requestData) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.REQUESTS.CREATE, {
        foodId,
        ...requestData
      })
      return response
    })
  }

  // Get user's food requests
  async getUserRequests(userId, userType) {
    return withErrorHandling(async () => {
      const endpoint = userType === 'Provider' 
        ? API_ENDPOINTS.REQUESTS.BY_PROVIDER(userId)
        : API_ENDPOINTS.REQUESTS.BY_RECEIVER(userId)
      
      const response = await apiService.get(endpoint)
      return response
    }, [])
  }

  // Update request status
  async updateRequestStatus(requestId, status) {
    return withErrorHandling(async () => {
      const response = await apiService.patch(API_ENDPOINTS.REQUESTS.UPDATE(requestId), {
        status
      })
      return response
    })
  }

  // Get user history
  async getUserHistory(userId) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.HISTORY.USER, { userId })
      return response
    }, [])
  }

  // Upload food image
  async uploadFoodImage(foodId, imageFile) {
    return withErrorHandling(async () => {
      const formData = new FormData()
      formData.append('image', imageFile)
      formData.append('foodId', foodId)
      
      const response = await apiService.upload('/foods/upload-image', formData)
      return response
    })
  }

  // Demo methods for offline functionality
  async demoCreateFood(foodData) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const newFood = {
      id: Date.now(),
      ...foodData,
      createdAt: new Date().toISOString(),
      status: 'available'
    }
    
    // Store in localStorage as fallback
    const existingFoods = JSON.parse(localStorage.getItem('foodshare_foods') || '[]')
    const updatedFoods = [...existingFoods, newFood]
    localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))
    
    return {
      success: true,
      data: newFood,
      error: null
    }
  }

  async demoGetFoods() {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const foods = JSON.parse(localStorage.getItem('foodshare_foods') || '[]')
    
    return {
      success: true,
      data: foods,
      error: null
    }
  }

  async demoUpdateFood(foodId, updateData) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 400))
    
    const foods = JSON.parse(localStorage.getItem('foodshare_foods') || '[]')
    const updatedFoods = foods.map(food => 
      food.id === foodId ? { ...food, ...updateData } : food
    )
    
    localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))
    
    const updatedFood = updatedFoods.find(food => food.id === foodId)
    
    return {
      success: true,
      data: updatedFood,
      error: null
    }
  }

  async demoDeleteFood(foodId) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const foods = JSON.parse(localStorage.getItem('foodshare_foods') || '[]')
    const updatedFoods = foods.filter(food => food.id !== foodId)
    
    localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))
    
    return {
      success: true,
      data: null,
      error: null
    }
  }
}

// Create singleton instance
const foodService = new FoodService()

export default foodService

// Export individual methods for convenience
export const {
  getAvailableFoods,
  getFoodsByProvider,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
  searchFoods,
  requestFood,
  getUserRequests,
  updateRequestStatus,
  getUserHistory,
  uploadFoodImage,
  demoCreateFood,
  demoGetFoods,
  demoUpdateFood,
  demoDeleteFood
} = foodService
