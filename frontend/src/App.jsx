import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { FoodProvider } from './context/FoodContext'
import Login from './components/Auth/Login'
import Dashboard from './components/Layout/Dashboard'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <FoodProvider>
        <Router>
          <div className="App">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard/*" element={<Dashboard />} />
              <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </Router>
      </FoodProvider>
    </AuthProvider>
  )
}

export default App
