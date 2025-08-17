// Food Service for managing food items
import apiService, { withErrorHandling } from './apiService.js'
import { API_ENDPOINTS } from '../config/api.js'

class FoodService {
  // Get all available foods
  async getAvailableFoods(filters = {}) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.FOODS.AVAILABLE, filters)
      // Extract foods array from the response data
      return {
        success: true,
        data: response.data?.foods || []
      }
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
      console.log('foodService - updateFood called:', { foodId, updateData })
      console.log('API endpoint:', API_ENDPOINTS.FOODS.UPDATE(foodId))
      const response = await apiService.put(API_ENDPOINTS.FOODS.UPDATE(foodId), updateData)
      console.log('foodService - updateFood response:', response)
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

  // Create food request (general request for food)
  async createFoodRequest(requestData) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.REQUESTS.CREATE, requestData)
      return response
    })
  }

  // Request specific food item (accept available food)
  async requestFood(foodId, requestData) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.REQUESTS.CREATE, {
        foodId,
        ...requestData
      })
      return response
    })
  }

  // Get user's food acceptances
  async getUserAcceptances(userId, userType) {
    return withErrorHandling(async () => {
      const endpoint = userType === 'Provider'
        ? API_ENDPOINTS.ACCEPTANCES.BY_PROVIDER(userId)
        : API_ENDPOINTS.ACCEPTANCES.BY_RECEIVER(userId)

      const response = await apiService.get(endpoint)
      return response
    }, [])
  }

  // Update acceptance status
  async updateAcceptanceStatus(acceptanceId, status) {
    return withErrorHandling(async () => {
      const response = await apiService.patch(API_ENDPOINTS.ACCEPTANCES.UPDATE(acceptanceId), {
        status
      })
      return response
    })
  }

  // Create food acceptance
  async createAcceptance(acceptanceData) {
    return withErrorHandling(async () => {
      const response = await apiService.post(API_ENDPOINTS.ACCEPTANCES.CREATE, acceptanceData)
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

  // Get requests by status
  async getRequestsByStatus(status) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.REQUESTS.LIST, { status })
      return response
    }, [])
  }

  // Get available requests for provider
  async getAvailableRequestsForProvider(providerId) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.REQUESTS.BY_PROVIDER(providerId))
      return response
    }, [])
  }

  // Get fulfilled requests by provider
  async getFulfilledRequestsByProvider(providerId) {
    return withErrorHandling(async () => {
      const response = await apiService.get(API_ENDPOINTS.REQUESTS.BY_PROVIDER(providerId), {
        status: 'Fulfilled'
      })
      return response
    }, [])
  }

  // Cancel a request
  async cancelRequest(requestId, reason = '') {
    return withErrorHandling(async () => {
      const response = await apiService.patch(API_ENDPOINTS.REQUESTS.UPDATE(requestId), {
        status: 'Cancelled',
        cancelledAt: new Date().toISOString(),
        cancellationReason: reason
      })
      return response
    })
  }

  // Fulfill a request (create food item for request)
  async fulfillRequest(requestId, foodData) {
    return withErrorHandling(async () => {
      // First create the food item
      const foodResponse = await this.createFood(foodData)

      if (foodResponse.success) {
        // Then update the request status
        const requestResponse = await apiService.patch(API_ENDPOINTS.REQUESTS.UPDATE(requestId), {
          status: 'Fulfilled',
          fulfilledAt: new Date().toISOString(),
          availableFoodId: foodResponse.data.id
        })

        return {
          success: true,
          data: {
            food: foodResponse.data,
            request: requestResponse.data
          }
        }
      }

      return foodResponse
    })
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
    console.log('demoCreateFood called with:', foodData)

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))

    const newFood = {
      id: Date.now(),
      ...foodData,
      createdAt: new Date().toISOString(),
      status: 'available'
    }

    console.log('Created new food:', newFood)

    // Store in localStorage as fallback
    const existingFoods = JSON.parse(localStorage.getItem('foodshare_foods') || '[]')
    const updatedFoods = [...existingFoods, newFood]
    localStorage.setItem('foodshare_foods', JSON.stringify(updatedFoods))

    console.log('Updated foods in localStorage:', updatedFoods.length, 'items')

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
  createFoodRequest,
  requestFood,
  getUserRequests,
  updateRequestStatus,
  getUserHistory,
  getRequestsByStatus,
  getAvailableRequestsForProvider,
  getFulfilledRequestsByProvider,
  cancelRequest,
  fulfillRequest,
  uploadFoodImage,
  demoCreateFood,
  demoGetFoods,
  demoUpdateFood,
  demoDeleteFood
} = foodService
