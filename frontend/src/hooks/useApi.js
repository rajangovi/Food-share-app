// Custom hooks for API operations
import { useState, useEffect, useCallback } from 'react'
import { withLoading } from '../services/apiService.js'

// Generic API hook
export const useApi = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await apiCall(...args)
      if (result.success) {
        setData(result.data)
        return result.data
      } else {
        setError(result.error)
        return null
      }
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, dependencies)

  return { data, loading, error, execute, setData }
}

// Hook for automatic API calls on mount
export const useApiEffect = (apiCall, dependencies = []) => {
  const { data, loading, error, execute } = useApi(apiCall, dependencies)

  useEffect(() => {
    execute()
  }, dependencies)

  return { data, loading, error, refetch: execute }
}

// Hook for paginated API calls
export const usePaginatedApi = (apiCall, initialPage = 1, pageSize = 10) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(initialPage)
  const [hasMore, setHasMore] = useState(true)
  const [total, setTotal] = useState(0)

  const loadPage = useCallback(async (pageNumber = page, reset = false) => {
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall({
        page: pageNumber,
        limit: pageSize
      })

      if (result.success) {
        const newData = result.data.items || result.data
        const totalCount = result.data.total || newData.length

        if (reset) {
          setData(newData)
        } else {
          setData(prev => [...prev, ...newData])
        }

        setTotal(totalCount)
        setHasMore(newData.length === pageSize && data.length + newData.length < totalCount)
        setPage(pageNumber)
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [apiCall, page, pageSize, data.length])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadPage(page + 1)
    }
  }, [loading, hasMore, page, loadPage])

  const refresh = useCallback(() => {
    setData([])
    setPage(initialPage)
    loadPage(initialPage, true)
  }, [initialPage, loadPage])

  useEffect(() => {
    loadPage(initialPage, true)
  }, [])

  return {
    data,
    loading,
    error,
    hasMore,
    total,
    page,
    loadMore,
    refresh
  }
}

// Hook for form submissions
export const useApiSubmit = (apiCall) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const submit = useCallback(async (formData) => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const result = await apiCall(formData)
      if (result.success) {
        setSuccess(true)
        return result.data
      } else {
        setError(result.error)
        return null
      }
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  const reset = useCallback(() => {
    setError(null)
    setSuccess(false)
  }, [])

  return { submit, loading, error, success, reset }
}

// Hook for optimistic updates
export const useOptimisticApi = (apiCall, updateLocalData) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = useCallback(async (optimisticData, actualData) => {
    // Apply optimistic update immediately
    updateLocalData(optimisticData)
    
    setLoading(true)
    setError(null)

    try {
      const result = await apiCall(actualData)
      if (result.success) {
        // Update with real data from server
        updateLocalData(result.data)
        return result.data
      } else {
        // Revert optimistic update on error
        updateLocalData(null, true) // true flag for revert
        setError(result.error)
        return null
      }
    } catch (err) {
      // Revert optimistic update on error
      updateLocalData(null, true)
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [apiCall, updateLocalData])

  return { execute, loading, error }
}

// Hook for debounced API calls (useful for search)
export const useDebouncedApi = (apiCall, delay = 300) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = useCallback(
    debounce(async (query) => {
      if (!query.trim()) {
        setData(null)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const result = await apiCall(query)
        if (result.success) {
          setData(result.data)
        } else {
          setError(result.error)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }, delay),
    [apiCall, delay]
  )

  return { data, loading, error, execute }
}

// Debounce utility function
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Hook for real-time data with polling
export const usePollingApi = (apiCall, interval = 5000, dependencies = []) => {
  const { data, loading, error, execute } = useApi(apiCall, dependencies)
  const [isPolling, setIsPolling] = useState(false)

  const startPolling = useCallback(() => {
    setIsPolling(true)
  }, [])

  const stopPolling = useCallback(() => {
    setIsPolling(false)
  }, [])

  useEffect(() => {
    if (!isPolling) return

    const intervalId = setInterval(() => {
      execute()
    }, interval)

    return () => clearInterval(intervalId)
  }, [isPolling, interval, execute])

  useEffect(() => {
    execute() // Initial load
  }, dependencies)

  return {
    data,
    loading,
    error,
    refetch: execute,
    startPolling,
    stopPolling,
    isPolling
  }
}
