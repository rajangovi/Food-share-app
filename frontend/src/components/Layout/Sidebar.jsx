import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Sidebar.css'

const Sidebar = ({ isOpen, onClose, isMobile }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleLinkClick = () => {
    if (isMobile && onClose) {
      onClose()
    }
  }

  const providerMenuItems = [
    { path: '/dashboard/my-foods', icon: '🍽️', label: 'My Foods' },
    { path: '/dashboard/add-food', icon: '➕', label: 'Add Food' },
    { path: '/dashboard/requested-food', icon: '🙋', label: 'Requested Food' },
    { path: '/dashboard/incoming-requests', icon: '📥', label: 'Incoming Requests' },
    { path: '/dashboard/fulfilled-requests', icon: '✅', label: 'Fulfilled Requests' },
  ]

  const receiverMenuItems = [
    { path: '/dashboard/available-food', icon: '🔍', label: 'Find Food' },
    { path: '/dashboard/request-food', icon: '🙋', label: 'Request Food' },
    { path: '/dashboard/my-requests', icon: '📋', label: 'My Requests' },
  ]

  const commonMenuItems = [
    { path: '/dashboard/profile', icon: '👤', label: 'Profile' },
    { path: '/dashboard/history', icon: '📋', label: 'History' },
    { path: '/dashboard/settings', icon: '⚙️', label: 'Settings' },
  ]

  // Add API Test for development
  const debugMenuItems = [
    { path: '/dashboard/api-test', icon: '🔧', label: 'API Test' },
  ]

  const menuItems = user?.userType === 'Provider' ? providerMenuItems : receiverMenuItems

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'} ${isMobile ? 'mobile' : 'desktop'}`}>
      <div className="sidebar-header">
        <h2 className={`sidebar-title ${!isOpen && !isMobile ? 'collapsed' : ''}`}>
          {!isOpen && !isMobile ? '🍽️' : '🍽️ FoodShare'}
        </h2>
        {(isOpen || isMobile) && (
          <div className="user-info">
            <div className="user-avatar">
              {user?.userType === 'Provider' ? '🏠' : '🤝'}
            </div>
            <div className="user-details">
              <p className="user-name">{user?.name || 'User'}</p>
              <p className="user-type">{user?.userType}</p>
            </div>
          </div>
        )}
        {!isOpen && !isMobile && (
          <div className="user-avatar-collapsed">
            {user?.userType === 'Provider' ? '🏠' : '🤝'}
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          {(isOpen || isMobile) && <h3>Main</h3>}
          <ul>
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                  onClick={handleLinkClick}
                  title={!isOpen && !isMobile ? item.label : ''}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {(isOpen || isMobile) && <span className="nav-label">{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="nav-section">
          {(isOpen || isMobile) && <h3>Account</h3>}
          <ul>
            {commonMenuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                  onClick={handleLinkClick}
                  title={!isOpen && !isMobile ? item.label : ''}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {(isOpen || isMobile) && <span className="nav-label">{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* Debug section - only show in development */}
        {import.meta.env.VITE_NODE_ENV !== 'production' && (
          <div className="nav-section">
            {(isOpen || isMobile) && <h3>Debug</h3>}
            <ul>
              {debugMenuItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
                    onClick={handleLinkClick}
                    title={!isOpen && !isMobile ? item.label : ''}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {(isOpen || isMobile) && <span className="nav-label">{item.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <button
          onClick={handleLogout}
          className="logout-btn"
          title={!isOpen && !isMobile ? 'Logout' : ''}
        >
          <span className="nav-icon">🚪</span>
          {(isOpen || isMobile) && <span className="nav-label">Logout</span>}
        </button>
      </div>
    </div>
  )
}

export default Sidebar
