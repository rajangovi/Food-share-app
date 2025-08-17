import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Login.css'

const Login = () => {
  const [step, setStep] = useState(1) // 1: phone, 2: otp, 3: user type, 4: profile (for registration)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [otp, setOtp] = useState('')
  const [userType, setUserType] = useState('')
  const [purpose, setPurpose] = useState('') // Store the purpose for OTP verification
  const [profileData, setProfileData] = useState({ name: '', location: '', providerType: 'home' }) // For registration
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [phoneCheckResult, setPhoneCheckResult] = useState(null)
  
  const { login, sendOTP, checkPhone, isAuthenticated } = useAuth()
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

    try {
      // Check phone number first
      const phoneCheckResult = await checkPhone(phoneNumber)

      if (!phoneCheckResult.success) {
        setError(phoneCheckResult.error || 'Failed to check phone number')
        setLoading(false)
        return
      }

      // Store the phone check result
      setPhoneCheckResult(phoneCheckResult.data)

      // Go to user type selection
      setStep(3)
      setLoading(false)
    } catch (error) {
      setError('Failed to check phone number. Please try again.')
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Verify OTP and login
      console.log('Verifying OTP with:', { phoneNumber, userType, purpose, profileData })
      const result = await login(phoneNumber, otp, userType, purpose, profileData)

      if (result.success) {
        navigate('/dashboard')
      } else {
        setError(result.error || 'Invalid OTP')
        setLoading(false)
      }
    } catch (error) {
      setError('Failed to verify OTP. Please try again.')
      setLoading(false)
    }
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!profileData.name.trim() || !profileData.location.trim()) {
      setError('Please fill in all required fields')
      return
    }

    // For Provider registration, also validate providerType
    if (userType === 'Provider' && !profileData.providerType) {
      setError('Please select a provider type')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Send OTP with profile data for registration
      const otpResult = await sendOTP(phoneNumber, userType, purpose)

      if (otpResult.success) {
        setStep(2) // Move to OTP verification
        setLoading(false)
        console.log('✅ Registration OTP sent successfully')
      } else {
        setError(otpResult.error || 'Failed to send OTP')
        setLoading(false)
      }
    } catch (error) {
      setError('Failed to send OTP. Please try again.')
      setLoading(false)
    }
  }

  const handleUserTypeSelection = async (selectedType) => {
    setUserType(selectedType)
    setLoading(true)
    setError('')

    try {
      // Use the stored phone check result
      if (!phoneCheckResult) {
        setError('Phone check data not available. Please try again.')
        setLoading(false)
        return
      }

      // Determine purpose based on selected user type and existing accounts
      const existingAccounts = phoneCheckResult.existingAccounts || []
      const availableTypes = phoneCheckResult.availableTypes || []

      let determinedPurpose
      if (existingAccounts.includes(selectedType)) {
        // User already has this account type - login
        determinedPurpose = 'login'
      } else if (availableTypes.includes(selectedType)) {
        // User can register for this type
        determinedPurpose = 'registration'
      } else {
        setError(`Cannot proceed as ${selectedType}. Please select a different user type.`)
        setLoading(false)
        return
      }

      // Store the purpose for later use in OTP verification
      setPurpose(determinedPurpose)

      // Check if profile data is needed for registration
      if (determinedPurpose === 'registration') {
        // Need to collect profile data first for both Provider and Receiver registration
        setStep(4) // Move to profile collection
        setLoading(false)
      } else {
        // Send OTP directly for login
        const otpResult = await sendOTP(phoneNumber, selectedType, determinedPurpose)

        if (otpResult.success) {
          setStep(2) // Move to OTP verification
          setLoading(false)
          console.log('✅ Login OTP sent successfully')
        } else {
          setError(otpResult.error || 'Failed to send OTP')
          setLoading(false)
        }
      }
    } catch (error) {
      setError('Failed to send OTP. Please try again.')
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
              {loading ? 'Processing...' : 'Continue'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="login-form">
            <h2>Enter OTP</h2>
            <p>OTP sent to {phoneNumber}</p>
            <p className="user-type-info">
              {purpose === 'login' ? '🔑 Logging in' : '📝 Registering'} as <strong>{userType}</strong>
            </p>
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
              onClick={() => setStep(purpose === 'registration' ? 4 : 3)}
              className="secondary-btn"
            >
              {purpose === 'registration' && userType === 'Receiver' ? 'Back to Profile' : 'Back to User Type'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="user-type-selection">
            <h2>Select User Type</h2>
            <p>How would you like to use FoodShare?</p>
            <p className="phone-info">Phone: {phoneNumber}</p>
            {phoneCheckResult && (
              <div className="phone-status">
                {phoneCheckResult.existingAccounts && phoneCheckResult.existingAccounts.length > 0 ? (
                  <div>
                    <p className="status-login">✅ Existing accounts: {phoneCheckResult.existingAccounts.join(', ')}</p>
                    {phoneCheckResult.availableTypes && phoneCheckResult.availableTypes.length > 0 && (
                      <p className="status-register">🆕 Can also register as: {phoneCheckResult.availableTypes.join(', ')}</p>
                    )}
                  </div>
                ) : (
                  <p className="status-register">🆕 New user - Registration</p>
                )}
              </div>
            )}
            
            <div className="user-type-options">
              <button
                onClick={() => handleUserTypeSelection('Provider')}
                disabled={loading}
                className="user-type-btn provider"
              >
                <div className="user-type-icon">🏠</div>
                <h3>Provider</h3>
                <p>Share food from home or restaurant</p>
                {phoneCheckResult && (
                  <div className="user-type-status">
                    {phoneCheckResult.existingAccounts?.includes('Provider') ? (
                      <span className="login-badge">Login</span>
                    ) : phoneCheckResult.availableTypes?.includes('Provider') ? (
                      <span className="register-badge">Register</span>
                    ) : (
                      <span className="unavailable-badge">Unavailable</span>
                    )}
                  </div>
                )}
              </button>
              
              <button
                onClick={() => handleUserTypeSelection('Receiver')}
                disabled={loading}
                className="user-type-btn receiver"
              >
                <div className="user-type-icon">🤝</div>
                <h3>Receiver</h3>
                <p>Find and receive shared food</p>
                {phoneCheckResult && (
                  <div className="user-type-status">
                    {phoneCheckResult.existingAccounts?.includes('Receiver') ? (
                      <span className="login-badge">Login</span>
                    ) : phoneCheckResult.availableTypes?.includes('Receiver') ? (
                      <span className="register-badge">Register</span>
                    ) : (
                      <span className="unavailable-badge">Unavailable</span>
                    )}
                  </div>
                )}
              </button>
            </div>
            
            {error && <div className="error-message">{error}</div>}
            {loading && <div className="loading">Sending OTP...</div>}

            <button
              type="button"
              onClick={() => setStep(1)}
              className="secondary-btn"
              disabled={loading}
            >
              Change Phone Number
            </button>
          </div>
        )}

        {step === 4 && (
          <form onSubmit={handleProfileSubmit} className="login-form">
            <h2>Complete Your Profile</h2>
            <p>Please provide your details to register as a {userType}</p>
            <p className="phone-info">Phone: {phoneNumber}</p>

            <div className="input-group">
              <input
                type="text"
                placeholder="Enter your full name"
                value={profileData.name}
                onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="input-group">
              <input
                type="text"
                placeholder="Enter your location"
                value={profileData.location}
                onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
                required
              />
            </div>

            {userType === 'Provider' && (
              <div className="input-group">
                <label htmlFor="providerType">Provider Type *</label>
                <select
                  id="providerType"
                  value={profileData.providerType}
                  onChange={(e) => setProfileData(prev => ({ ...prev, providerType: e.target.value }))}
                  required
                  className="select-input"
                >
                  <option value="home">🏠 Home Cook</option>
                  <option value="hotel">🏨 Hotel/Restaurant</option>
                </select>
              </div>
            )}

            {error && <div className="error-message">{error}</div>}

            <button type="submit" disabled={loading} className="primary-btn">
              {loading ? 'Sending OTP...' : 'Continue to OTP'}
            </button>

            <button
              type="button"
              onClick={() => setStep(3)}
              className="secondary-btn"
              disabled={loading}
            >
              Back to User Type
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default Login
