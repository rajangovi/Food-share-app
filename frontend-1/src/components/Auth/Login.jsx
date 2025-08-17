import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Login.css'

const Login = () => {
  const [step, setStep] = useState(1) // 1: phone, 2: otp, 3: user type
  const [phoneNumber, setPhoneNumber] = useState('')
  const [otp, setOtp] = useState('')
  const [userType, setUserType] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, navigate])

  const handleSendOTP = async (e) => {
    e.preventDefault()
    if (!phoneNumber || phoneNumber.length < 10) {
      setError('Please enter a valid phone number')
      return
    }
    
    setLoading(true)
    setError('')
    
    // Simulate sending OTP
    setTimeout(() => {
      setLoading(false)
      setStep(2)
      alert('OTP sent! Use 123456 for demo')
    }, 1000)
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP')
      return
    }
    
    setLoading(true)
    setError('')
    
    // Move to user type selection
    setTimeout(() => {
      setLoading(false)
      setStep(3)
    }, 1000)
  }

  const handleUserTypeSelection = async (selectedType) => {
    setUserType(selectedType)
    setLoading(true)
    setError('')
    
    const result = await login(phoneNumber, otp, selectedType)
    
    if (result.success) {
      navigate('/dashboard')
    } else {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🍽️ FoodShare</h1>
          <p>Share food, reduce waste</p>
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOTP} className="login-form">
            <h2>Enter Phone Number</h2>
            <div className="input-group">
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                maxLength="10"
                required
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <button type="submit" disabled={loading} className="primary-btn">
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="login-form">
            <h2>Enter OTP</h2>
            <p>OTP sent to {phoneNumber}</p>
            <div className="input-group">
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength="6"
                required
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <button type="submit" disabled={loading} className="primary-btn">
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button 
              type="button" 
              onClick={() => setStep(1)} 
              className="secondary-btn"
            >
              Change Number
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="user-type-selection">
            <h2>Select User Type</h2>
            <p>How would you like to use FoodShare?</p>
            
            <div className="user-type-options">
              <button
                onClick={() => handleUserTypeSelection('Provider')}
                disabled={loading}
                className="user-type-btn provider"
              >
                <div className="user-type-icon">🏠</div>
                <h3>Provider</h3>
                <p>Share food from home or restaurant</p>
              </button>
              
              <button
                onClick={() => handleUserTypeSelection('Receiver')}
                disabled={loading}
                className="user-type-btn receiver"
              >
                <div className="user-type-icon">🤝</div>
                <h3>Receiver</h3>
                <p>Find and receive shared food</p>
              </button>
            </div>
            
            {error && <div className="error-message">{error}</div>}
            {loading && <div className="loading">Setting up your account...</div>}
          </div>
        )}
      </div>
    </div>
  )
}

export default Login
