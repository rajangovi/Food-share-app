// API Test Component for debugging backend connections
import React, { useState } from 'react'
import apiService from '../../services/apiService.js'
import authService from '../../services/authService.js'
import foodService from '../../services/foodService.js'
import { API_ENDPOINTS, API_BASE_URL } from '../../config/api.js'
import { resetSampleData, clearSampleData } from '../../utils/sampleData.js'
import './ApiTest.css'

const ApiTest = () => {
  const [results, setResults] = useState({})
  const [loading, setLoading] = useState({})

  const addResult = (testName, result) => {
    setResults(prev => ({
      ...prev,
      [testName]: result
    }))
  }

  const setTestLoading = (testName, isLoading) => {
    setLoading(prev => ({
      ...prev,
      [testName]: isLoading
    }))
  }

  const testConnection = async () => {
    const testName = 'connection'
    setTestLoading(testName, true)
    
    try {
      const response = await fetch(API_BASE_URL.replace('/api', '/health'))
      const data = await response.json()
      
      addResult(testName, {
        success: true,
        status: response.status,
        data: data,
        message: 'Backend connection successful'
      })
    } catch (error) {
      addResult(testName, {
        success: false,
        error: error.message,
        message: 'Backend connection failed'
      })
    } finally {
      setTestLoading(testName, false)
    }
  }

  const testAuth = async () => {
    const testName = 'auth'
    setTestLoading(testName, true)
    
    try {
      const result = await authService.sendOTP('1234567890')
      addResult(testName, {
        success: result.success,
        data: result.data,
        error: result.error,
        message: result.success ? 'OTP service working' : 'OTP service failed'
      })
    } catch (error) {
      addResult(testName, {
        success: false,
        error: error.message,
        message: 'Auth service error'
      })
    } finally {
      setTestLoading(testName, false)
    }
  }

  const testFoodService = async () => {
    const testName = 'foods'
    setTestLoading(testName, true)
    
    try {
      const result = await foodService.getAvailableFoods()
      addResult(testName, {
        success: result.success,
        data: result.data,
        error: result.error,
        message: result.success ? 'Food service working' : 'Food service failed'
      })
    } catch (error) {
      addResult(testName, {
        success: false,
        error: error.message,
        message: 'Food service error'
      })
    } finally {
      setTestLoading(testName, false)
    }
  }

  const testDemoMode = async () => {
    const testName = 'demo'
    setTestLoading(testName, true)
    
    try {
      const authResult = await authService.demoLogin('1234567890', 'Provider')
      const foodResult = await foodService.demoGetFoods()
      
      addResult(testName, {
        success: authResult.success && foodResult.success,
        data: { auth: authResult.data, foods: foodResult.data },
        message: 'Demo mode working'
      })
    } catch (error) {
      addResult(testName, {
        success: false,
        error: error.message,
        message: 'Demo mode error'
      })
    } finally {
      setTestLoading(testName, false)
    }
  }

  const runAllTests = async () => {
    await testConnection()
    await testAuth()
    await testFoodService()
    await testDemoMode()
  }

  const clearResults = () => {
    setResults({})
  }

  const testResetSampleData = () => {
    const testName = 'resetSampleData'
    setTestLoading(testName, true)

    try {
      resetSampleData()
      addResult(testName, {
        success: true,
        message: 'Sample data reset successfully',
        data: {
          action: 'Reset localStorage with sample food and request data',
          timestamp: new Date().toISOString()
        }
      })
    } catch (error) {
      addResult(testName, {
        success: false,
        error: error.message,
        message: 'Failed to reset sample data'
      })
    } finally {
      setTestLoading(testName, false)
    }
  }

  const getStatusIcon = (result) => {
    if (!result) return '⏳'
    return result.success ? '✅' : '❌'
  }

  const getStatusColor = (result) => {
    if (!result) return '#666'
    return result.success ? '#28a745' : '#dc3545'
  }

  return (
    <div className="api-test-container">
      <div className="api-test-header">
        <h2>🔧 API Connection Test</h2>
        <p>Test backend connectivity and API services</p>
      </div>

      <div className="api-config-info">
        <h3>📡 Current Configuration</h3>
        <div className="config-item">
          <strong>API Base URL:</strong> {API_BASE_URL}
        </div>
        <div className="config-item">
          <strong>Environment:</strong> {import.meta.env.VITE_NODE_ENV || 'development'}
        </div>
        <div className="config-item">
          <strong>Demo Mode:</strong> {import.meta.env.VITE_ENABLE_DEMO_MODE === 'true' ? 'Enabled' : 'Disabled'}
        </div>
      </div>

      <div className="test-controls">
        <button onClick={runAllTests} className="test-btn primary">
          🚀 Run All Tests
        </button>
        <button onClick={testConnection} className="test-btn">
          🌐 Test Connection
        </button>
        <button onClick={testAuth} className="test-btn">
          🔐 Test Auth
        </button>
        <button onClick={testFoodService} className="test-btn">
          🍽️ Test Food Service
        </button>
        <button onClick={testDemoMode} className="test-btn">
          🎭 Test Demo Mode
        </button>
        <button onClick={testResetSampleData} className="test-btn">
          🔄 Reset Sample Data
        </button>
        <button onClick={clearResults} className="test-btn secondary">
          🗑️ Clear Results
        </button>
      </div>

      <div className="test-results">
        <h3>📊 Test Results</h3>
        
        {Object.keys(results).length === 0 && (
          <div className="no-results">
            No tests run yet. Click a test button to start.
          </div>
        )}

        {Object.entries(results).map(([testName, result]) => (
          <div key={testName} className="test-result">
            <div className="result-header">
              <span className="result-icon">{getStatusIcon(result)}</span>
              <span className="result-title">{testName.toUpperCase()}</span>
              <span 
                className="result-status"
                style={{ color: getStatusColor(result) }}
              >
                {result.message}
              </span>
              {loading[testName] && <span className="loading-spinner">⏳</span>}
            </div>
            
            {result.error && (
              <div className="result-error">
                <strong>Error:</strong> {result.error}
              </div>
            )}
            
            {result.data && (
              <details className="result-data">
                <summary>View Response Data</summary>
                <pre>{JSON.stringify(result.data, null, 2)}</pre>
              </details>
            )}
          </div>
        ))}
      </div>

      <div className="api-endpoints">
        <h3>🎯 Available Endpoints</h3>
        <div className="endpoints-grid">
          <div className="endpoint-group">
            <h4>Authentication</h4>
            <ul>
              <li>POST {API_ENDPOINTS.AUTH.SEND_OTP}</li>
              <li>POST {API_ENDPOINTS.AUTH.VERIFY_OTP}</li>
              <li>POST {API_ENDPOINTS.AUTH.LOGOUT}</li>
            </ul>
          </div>
          
          <div className="endpoint-group">
            <h4>Foods</h4>
            <ul>
              <li>GET {API_ENDPOINTS.FOODS.LIST}</li>
              <li>POST {API_ENDPOINTS.FOODS.CREATE}</li>
              <li>GET {API_ENDPOINTS.FOODS.AVAILABLE}</li>
            </ul>
          </div>
          
          <div className="endpoint-group">
            <h4>Requests</h4>
            <ul>
              <li>POST {API_ENDPOINTS.REQUESTS.CREATE}</li>
              <li>GET {API_ENDPOINTS.REQUESTS.LIST}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApiTest
