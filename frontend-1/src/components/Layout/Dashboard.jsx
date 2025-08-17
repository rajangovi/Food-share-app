import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Sidebar from './Sidebar'
import Profile from '../Profile/Profile'
import Settings from '../Settings/Settings'
import History from '../History/History'
import AddFood from '../Provider/AddFood'
import FoodList from '../Provider/FoodList'
import AvailableFood from '../Receiver/AvailableFood'
import ApiTest from '../Debug/ApiTest'
import './Dashboard.css'

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true) // Default open on desktop
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      setSidebarOpen(!mobile) // Open on desktop, closed on mobile by default
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const closeSidebar = () => {
    setSidebarOpen(false)
  }

  if (!isAuthenticated || !user) {
    return <div className="loading-screen">
      <div className="loading-spinner">🍽️</div>
      <p>Loading...</p>
    </div>
  }

  return (
    <div className={`dashboard ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} isMobile={isMobile} />
      {sidebarOpen && isMobile && <div className="sidebar-overlay" onClick={closeSidebar}></div>}

      <div className="dashboard-content">
        <div className="dashboard-header">
          <div className="header-left">
            <button className="menu-toggle-btn" onClick={toggleSidebar}>
              <span className={`hamburger-line ${sidebarOpen ? 'open' : ''}`}></span>
              <span className={`hamburger-line ${sidebarOpen ? 'open' : ''}`}></span>
              <span className={`hamburger-line ${sidebarOpen ? 'open' : ''}`}></span>
            </button>
            <h1>Welcome, {user.name || 'User'}!</h1>
          </div>
          <p className="user-type-badge">{user.userType}</p>
        </div>
        
        <div className="dashboard-main">
          <Routes>
            {/* Common routes */}
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/history" element={<History />} />
            <Route path="/api-test" element={<ApiTest />} />
            
            {/* Provider-specific routes */}
            {user.userType === 'Provider' && (
              <>
                <Route path="/add-food" element={<AddFood />} />
                <Route path="/my-foods" element={<FoodList />} />
                <Route path="/" element={<Navigate to="/dashboard/my-foods" replace />} />
              </>
            )}
            
            {/* Receiver-specific routes */}
            {user.userType === 'Receiver' && (
              <>
                <Route path="/available-food" element={<AvailableFood />} />
                <Route path="/" element={<Navigate to="/dashboard/available-food" replace />} />
              </>
            )}
            
            {/* Default redirect */}
            <Route path="*" element={
              <Navigate 
                to={user.userType === 'Provider' ? '/dashboard/my-foods' : '/dashboard/available-food'} 
                replace 
              />
            } />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
