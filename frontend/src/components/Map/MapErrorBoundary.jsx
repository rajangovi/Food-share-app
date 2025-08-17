import React from 'react'

class MapErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    // Log the error for debugging
    console.error('Map Error Boundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="map-error-boundary" style={{ 
          height: this.props.height || '400px', 
          width: this.props.width || '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
          border: '2px dashed #dee2e6',
          borderRadius: '12px',
          color: '#6c757d'
        }}>
          <div style={{ textAlign: 'center', padding: '2rem', maxWidth: '400px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
            <h3 style={{ margin: '0 0 1rem 0', color: '#495057', fontSize: '1.25rem', fontWeight: 600 }}>
              Map Error
            </h3>
            <p style={{ margin: '0 0 1.5rem 0', color: '#6c757d', lineHeight: 1.5 }}>
              Something went wrong while loading the map. Please try refreshing the page.
            </p>
            <button 
              onClick={() => this.setState({ hasError: false, error: null })}
              style={{
                background: '#007bff',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '8px',
                fontSize: '0.875rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => e.target.style.background = '#0056b3'}
              onMouseOut={(e) => e.target.style.background = '#007bff'}
            >
              Try Again
            </button>
            {this.props.showDetails && this.state.error && (
              <details style={{ marginTop: '1rem', textAlign: 'left' }}>
                <summary style={{ cursor: 'pointer', color: '#6c757d' }}>Error Details</summary>
                <pre style={{ 
                  background: '#f8f9fa', 
                  padding: '0.5rem', 
                  borderRadius: '4px', 
                  fontSize: '0.75rem',
                  overflow: 'auto',
                  marginTop: '0.5rem'
                }}>
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default MapErrorBoundary
