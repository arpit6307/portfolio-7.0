import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import React, { lazy, Suspense } from 'react';

// Public Pages
import Home from './pages/Home';
import AdminLogin from './pages/AdminLogin';

// Protected Route Component
import ProtectedRoute from './components/ProtectedRoute'; 

// Custom UI Components
import BootupScreen from './components/BootupScreen'; // The unique terminal loader

// Lazy load the Admin Dashboard for better initial performance
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function App() {
  return (
    <Router>
      {/* Suspense uses the custom BootupScreen as fallback */}
      <Suspense fallback={<BootupScreen />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/admin-login" element={<AdminLogin />} />

          {/* Protected Routes Group - Only accessible if admin is logged in */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<AdminDashboard />} /> 
          </Route>
          
          {/* 404 Not Found Page */}
          <Route path="*" element={
            <div className="text-center p-5" style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#F0F0F0' }}>
              <h1 className="display-1 text-info">404</h1>
              <p className="lead">Page Not Found. <Link to="/" className="text-info">Go Home</Link></p>
            </div>
          } />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;