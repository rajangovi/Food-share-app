import React, { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Sidebar from './Sidebar'
import Profile from '../Profile/Profile'
import Settings from '../Settings/Settings'
import History from '../History/History'
import AddFood from '../Provider/AddFood'
import FoodList from '../Provider/FoodList'
import AvailableFood from '../Receiver/AvailableFood'
import './Dashboard.css'

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  if (!isAuthenticated || !user) {
    return <div>Loading...</div>
  }

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Welcome, {user.name || 'User'}!</h1>
          <p className="user-type-badge">{user.userType}</p>
        </div>
        
        <div className="dashboard-main">
          <Routes>
            {/* Common routes */}
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/history" element={<History />} />
            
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
