import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Sidebar from './Sidebar'
import Profile from '../Profile/Profile'
import Settings from '../Settings/Settings'
import History from '../History/History'
import AddFood from '../Provider/AddFood'
import FoodList from '../Provider/FoodList'
import RequestedFood from '../Provider/RequestedFood'
import IncomingRequests from '../Provider/IncomingRequests'
import FulfilledRequests from '../Provider/FulfilledRequests'

import AvailableFood from '../Receiver/AvailableFood'
import RequestFood from '../Receiver/RequestFood'
import MyRequests from '../Receiver/MyRequests'
import ApiTest from '../Debug/ApiTest'
import './Dashboard.css'

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true) // Default open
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
      // Don't automatically close sidebar on mobile - let user control it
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
          <div className="header-right">
            <p className="user-type-badge">{user.userType}</p>
            <div className="auth-status" title={`Token: ${localStorage.getItem('foodshare_token') ? 'Present' : 'Missing'}`}>
              {localStorage.getItem('foodshare_token') ? '🔐' : '🔓'}
            </div>
          </div>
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
                <Route path="/requested-food" element={<RequestedFood />} />
                <Route path="/incoming-requests" element={<IncomingRequests />} />
                <Route path="/fulfilled-requests" element={<FulfilledRequests />} />
                <Route path="/" element={<Navigate to="/dashboard/my-foods" replace />} />
              </>
            )}
            
            {/* Receiver-specific routes */}
            {user.userType === 'Receiver' && (
              <>
                <Route path="/available-food" element={<AvailableFood />} />
                <Route path="/request-food" element={<RequestFood />} />
                <Route path="/my-requests" element={<MyRequests />} />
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
