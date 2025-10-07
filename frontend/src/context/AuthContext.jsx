// frontend/src/context/AuthContext.jsx - COMPLETE FIX
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Check authentication on app start
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const userData = localStorage.getItem('user');
      
      console.log('🔐 Checking auth...', { token: !!token, userData: !!userData });
      
      if (token && userData) {
        // ✅ Set user immediately for better UX
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setIsAuthenticated(true);
        console.log('✅ User authenticated from localStorage');
      }
    } catch (error) {
      console.error('Auth check error:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const sendOTP = async (phone) => {
    try {
      const response = await authAPI.sendOTP(phone);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to send OTP');
    }
  };

  const verifyOTP = async (phone, otp) => {
    try {
      const response = await authAPI.verifyOTP(phone, otp);
      
      console.log('🔐 Verify OTP Response:', response.data);
      
      if (response.data.success) {
        const { token, user } = response.data;
        
        // ✅ Save to localStorage
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // ✅ Update state IMMEDIATELY
        setUser(user);
        setIsAuthenticated(true);
        
        console.log('✅ Login successful, user state updated');
        
        return response.data;
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      throw new Error(error.response?.data?.message || 'Failed to verify OTP');
    }
  };

  const logout = () => {
    console.log('🚪 Logging out...');
    // ✅ Clear everything
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    
    // ✅ Reset state
    setUser(null);
    setIsAuthenticated(false);
    
    console.log('✅ Logout successful');
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    sendOTP,
    verifyOTP,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};