import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import './Settings.css'

const Settings = () => {
  const { user, logout } = useAuth()
  const [settings, setSettings] = useState({
    notifications: true,
    emailUpdates: false,
    locationSharing: true,
    darkMode: false
  })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleSettingChange = (setting) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }))
  }

  const handleDeleteAccount = () => {
    // In a real app, this would call an API to delete the account
    alert('Account deletion would be implemented here')
    setShowDeleteConfirm(false)
  }

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all your data? This action cannot be undone.')) {
      localStorage.removeItem('foodshare_foods')
      localStorage.removeItem('foodshare_history')
      alert('Data cleared successfully!')
    }
  }

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h2>Settings</h2>
        <p>Manage your app preferences</p>
      </div>

      <div className="settings-sections">
        {/* Notifications Section */}
        <div className="settings-section">
          <h3>Notifications</h3>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h4>Push Notifications</h4>
                <p>Receive notifications about food requests and updates</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={() => handleSettingChange('notifications')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h4>Email Updates</h4>
                <p>Get weekly summaries and important updates via email</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.emailUpdates}
                  onChange={() => handleSettingChange('emailUpdates')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Privacy Section */}
        <div className="settings-section">
          <h3>Privacy</h3>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h4>Location Sharing</h4>
                <p>Allow others to see your general location for food pickup</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.locationSharing}
                  onChange={() => handleSettingChange('locationSharing')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Appearance Section */}
        <div className="settings-section">
          <h3>Appearance</h3>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h4>Dark Mode</h4>
                <p>Switch to dark theme for better viewing in low light</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.darkMode}
                  onChange={() => handleSettingChange('darkMode')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Account Section */}
        <div className="settings-section">
          <h3>Account</h3>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <h4>User Type</h4>
                <p>Current: {user?.userType}</p>
              </div>
              <span className="setting-value">{user?.userType}</span>
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h4>Phone Number</h4>
                <p>{user?.phoneNumber}</p>
              </div>
              <span className="setting-value">Verified</span>
            </div>
          </div>
        </div>

        {/* Data Management Section */}
        <div className="settings-section">
          <h3>Data Management</h3>
          <div className="settings-list">
            <div className="setting-item action-item">
              <div className="setting-info">
                <h4>Clear App Data</h4>
                <p>Remove all your food items and history</p>
              </div>
              <button 
                onClick={handleClearData}
                className="action-btn warning-btn"
              >
                Clear Data
              </button>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="settings-section danger-section">
          <h3>Danger Zone</h3>
          <div className="settings-list">
            <div className="setting-item action-item">
              <div className="setting-info">
                <h4>Delete Account</h4>
                <p>Permanently delete your account and all associated data</p>
              </div>
              <button 
                onClick={() => setShowDeleteConfirm(true)}
                className="action-btn danger-btn"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Delete Account</h3>
            <p>Are you sure you want to delete your account? This action cannot be undone.</p>
            <div className="modal-actions">
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="cancel-btn"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteAccount}
                className="confirm-delete-btn"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings
