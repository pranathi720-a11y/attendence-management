import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AttendanceManagement from './pages/AttendanceManagement';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    // Check if token and user data are persisted in storage
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        // Safe parse in case local storage data is corrupted or invalid
        setCurrentUser(JSON.parse(userData));
      } catch (err) {
        console.error("Session parse error, clearing credentials:", err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setAuthLoading(false);
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (authLoading) {
    return <div className="app-loading-splash">Verifying session...</div>;
  }

  return (
    <Router>
      <div className="app-container">
        {currentUser && <Navbar user={currentUser} onLogout={handleLogout} />}
        
        <div className="main-layout-wrapper">
          {currentUser && <Sidebar />}
          
          <main className={`main-content-panel ${currentUser ? 'with-sidebar' : 'full-width'}`}>
            <Routes>
              {/* Public Routes */}
              <Route 
                path="/login" 
                element={
                  !currentUser ? (
                    <Login onLoginSuccess={handleLoginSuccess} />
                  ) : (
                    <Navigate to="/" replace />
                  )
                } 
              />
              <Route 
                path="/register" 
                element={
                  !currentUser ? (
                    <Register onLoginSuccess={handleLoginSuccess} />
                  ) : (
                    <Navigate to="/" replace />
                  )
                } 
              />

              {/* Protected Dashboard Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/profile" element={<Profile onProfileUpdate={handleLoginSuccess} onLogout={handleLogout} />} />
                <Route path="/attendance" element={<AttendanceManagement />} />
              </Route>

              {/* Redirect fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
