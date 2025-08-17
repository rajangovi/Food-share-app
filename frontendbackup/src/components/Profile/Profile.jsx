import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import './Profile.css'

const Profile = () => {
  const { user, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    location: user?.location || '',
    bio: user?.bio || ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      updateProfile(formData)
      setIsEditing(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      location: user?.location || '',
      bio: user?.bio || ''
    })
    setIsEditing(false)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h2>Profile</h2>
        <p>Manage your account information</p>
      </div>

      {success && (
        <div className="success-message">
          ✅ Profile updated successfully!
        </div>
      )}

      <div className="profile-card">
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            {user?.userType === 'Provider' ? '🏠' : '🤝'}
          </div>
          <div className="profile-basic-info">
            <h3>{user?.name || 'User'}</h3>
            <p className="user-type-badge">{user?.userType}</p>
            <p className="member-since">
              Member since {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>

        <div className="profile-form-section">
          {!isEditing ? (
            <div className="profile-view">
              <div className="profile-field">
                <label>Phone Number</label>
                <p>{user?.phoneNumber}</p>
              </div>
              
              <div className="profile-field">
                <label>Name</label>
                <p>{user?.name || 'Not provided'}</p>
              </div>
              
              <div className="profile-field">
                <label>Email</label>
                <p>{user?.email || 'Not provided'}</p>
              </div>
              
              <div className="profile-field">
                <label>Location</label>
                <p>{user?.location || 'Not provided'}</p>
              </div>
              
              <div className="profile-field">
                <label>Bio</label>
                <p>{user?.bio || 'No bio added yet'}</p>
              </div>
              
              <div className="profile-actions">
                <button 
                  onClick={() => setIsEditing(true)}
                  className="edit-btn"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="profile-edit-form">
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={user?.phoneNumber}
                  disabled
                  className="disabled-input"
                />
                <small>Phone number cannot be changed</small>
              </div>
              
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your name"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                />
              </div>
              
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Enter your location"
                />
              </div>
              
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Tell us about yourself..."
                  rows="4"
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={handleCancel}
                  className="cancel-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="save-btn"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
