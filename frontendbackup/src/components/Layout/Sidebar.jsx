import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Sidebar.css'

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const providerMenuItems = [
    { path: '/dashboard/my-foods', icon: '🍽️', label: 'My Foods' },
    { path: '/dashboard/add-food', icon: '➕', label: 'Add Food' },
  ]

  const receiverMenuItems = [
    { path: '/dashboard/available-food', icon: '🔍', label: 'Find Food' },
  ]

  const commonMenuItems = [
    { path: '/dashboard/profile', icon: '👤', label: 'Profile' },
    { path: '/dashboard/history', icon: '📋', label: 'History' },
    { path: '/dashboard/settings', icon: '⚙️', label: 'Settings' },
  ]

  const menuItems = user?.userType === 'Provider' ? providerMenuItems : receiverMenuItems

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>🍽️ FoodShare</h2>
        <div className="user-info">
          <div className="user-avatar">
            {user?.userType === 'Provider' ? '🏠' : '🤝'}
          </div>
          <div className="user-details">
            <p className="user-name">{user?.name || 'User'}</p>
            <p className="user-type">{user?.userType}</p>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <h3>Main</h3>
          <ul>
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink 
                  to={item.path} 
                  className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="nav-section">
          <h3>Account</h3>
          <ul>
            {commonMenuItems.map((item) => (
              <li key={item.path}>
                <NavLink 
                  to={item.path} 
                  className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn">
          <span className="nav-icon">🚪</span>
          <span className="nav-label">Logout</span>
        </button>
      </div>
    </div>
  )
}

export default Sidebar
