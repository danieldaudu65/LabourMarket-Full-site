// ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    // No token, redirect to login
    return <Navigate to="/login" replace />;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp * 1000; // JWT exp is in seconds
    if (Date.now() > expiry) {
      // Token expired, clear storage and redirect
      localStorage.clear();
      return <Navigate to="/login" replace />;
    }
  } catch (err) {
    // Invalid token
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }

  // Token valid, allow access
  return children;
};

export default ProtectedRoute;
