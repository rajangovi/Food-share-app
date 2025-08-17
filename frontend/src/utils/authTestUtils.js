// Utility functions for testing authentication scenarios

export const simulateTokenExpiration = () => {
  // Set an expired token to test logout behavior
  const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjJ9.expired'
  localStorage.setItem('foodshare_token', expiredToken)
  localStorage.setItem('foodshare_user', JSON.stringify({
    id: 'test-user',
    name: 'Test User',
    phoneNumber: '+1234567890',
    role: 'receiver'
  }))
  console.log('🧪 Simulated expired token for testing logout behavior')
}

export const clearAllAuthData = () => {
  localStorage.removeItem('foodshare_token')
  localStorage.removeItem('foodshare_user')
  localStorage.removeItem('foodshare_foods')
  localStorage.removeItem('foodshare_history')
  console.log('🧹 Cleared all authentication data')
}

export const checkAuthState = () => {
  const token = localStorage.getItem('foodshare_token')
  const user = localStorage.getItem('foodshare_user')
  
  console.log('🔍 Current Auth State:')
  console.log('  Token:', token ? 'Present' : 'Missing')
  console.log('  User:', user ? JSON.parse(user).name : 'Missing')
  
  return {
    hasToken: !!token,
    hasUser: !!user,
    token: token,
    user: user ? JSON.parse(user) : null
  }
}

export const testLogoutScenarios = {
  // Test logout with valid token
  validToken: async (authService) => {
    console.log('🧪 Testing logout with valid token...')
    try {
      const result = await authService.logout()
      console.log('✅ Logout successful:', result)
      return true
    } catch (error) {
      console.error('❌ Logout failed:', error)
      return false
    }
  },

  // Test logout with expired token
  expiredToken: async (authService) => {
    console.log('🧪 Testing logout with expired token...')
    simulateTokenExpiration()
    
    try {
      const result = await authService.logout()
      console.log('✅ Logout with expired token successful:', result)
      return true
    } catch (error) {
      console.error('❌ Logout with expired token failed:', error)
      return false
    }
  },

  // Test logout with no token
  noToken: async (authService) => {
    console.log('🧪 Testing logout with no token...')
    clearAllAuthData()
    
    try {
      const result = await authService.logout()
      console.log('✅ Logout with no token successful:', result)
      return true
    } catch (error) {
      console.error('❌ Logout with no token failed:', error)
      return false
    }
  }
}

// Helper to run all logout tests
export const runLogoutTests = async (authService) => {
  console.log('🚀 Running logout tests...')
  
  const results = {
    validToken: await testLogoutScenarios.validToken(authService),
    expiredToken: await testLogoutScenarios.expiredToken(authService),
    noToken: await testLogoutScenarios.noToken(authService)
  }
  
  const passed = Object.values(results).filter(Boolean).length
  const total = Object.keys(results).length
  
  console.log(`📊 Logout Tests Results: ${passed}/${total} passed`)
  console.log('Results:', results)
  
  return results
}

// Debug helper for authentication issues
export const debugAuthIssues = () => {
  console.log('🔧 Debugging Authentication Issues:')
  
  // Check environment variables
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
  const demoMode = import.meta.env.VITE_ENABLE_DEMO_MODE
  
  console.log('Environment:')
  console.log('  API Base URL:', apiBaseUrl || 'Not set')
  console.log('  Demo Mode:', demoMode || 'Not set')
  
  // Check local storage
  const authState = checkAuthState()
  
  // Check if backend is reachable
  fetch(`${apiBaseUrl}/health`)
    .then(response => {
      console.log('Backend Health Check:', response.ok ? '✅ Reachable' : '❌ Error')
    })
    .catch(error => {
      console.log('Backend Health Check: ❌ Unreachable', error.message)
    })
  
  return {
    environment: { apiBaseUrl, demoMode },
    authState,
    timestamp: new Date().toISOString()
  }
}
