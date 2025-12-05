import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
  const { currentUser } = useAuth();
  
  // Outlet चाइल्ड राउट्स को रेंडर करता है
  // यदि currentUser है, तो डैशबोर्ड दिखाएं (Outlet)
  // यदि नहीं है, तो लॉगिन पेज पर रीडायरेक्ट करें
  return currentUser ? <Outlet /> : <Navigate to="/admin-login" replace />;
};

export default ProtectedRoute;