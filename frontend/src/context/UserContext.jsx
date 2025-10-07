import React, { createContext, useState, useContext, useEffect } from 'react';
import { userAPI } from '../utils/api';
import { useAuth } from './AuthContext';

const UserContext = createContext();

// In your UserContext.jsx - addNewAddress function should return the address
const addNewAddress = async (addressData) => {
  try {
    const response = await userAPI.addAddress(addressData);
    if (response.data.success) {
      // Refresh addresses
      await refreshAddresses();
      return {
        success: true,
        address: response.data.address // Make sure backend returns the created address
      };
    }
  } catch (error) {
    console.error('Add address error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to add address'
    };
  }
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  // const [wallet, setWallet] = useState(null);
  const [loyalty, setLoyalty] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const fetchUserProfile = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      const response = await userAPI.getProfile();
      setUserProfile(response.data.user);
      setAddresses(response.data.user.addresses || []);
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  // const fetchWalletInfo = async () => {
  //   if (!isAuthenticated) return;
    
  //   try {
  //     const response = await userAPI.getWallet();
  //     setWallet(response.data.wallet);
  //     setLoyalty(response.data.loyalty);
  //   } catch (error) {
  //     console.error('Failed to fetch wallet info:', error);
  //   }
  // };

  const updateProfile = async (profileData) => {
    try {
      const response = await userAPI.updateProfile(profileData);
      setUserProfile(response.data.user);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Failed to update profile:', error);
      return { success: false, error: error.response?.data };
    }
  };

const addNewAddress = async (addressData) => {
  try {
    console.log('📍 Adding new address:', addressData);
    const response = await userAPI.addAddress(addressData);
    
    if (response.data.success) {
      console.log('✅ Address added successfully');
      return { success: true, data: response.data };
    } else {
      console.log('❌ Address add failed:', response.data.message);
      return { success: false, error: response.data };
    }
  } catch (error) {
    console.error('❌ Add address error:', error.response?.data || error.message);
    return { 
      success: false, 
      error: error.response?.data || { message: 'Failed to add address' } 
    };
  }
};


  const updateUserAddress = async (addressId, addressData) => {
    try {
      const response = await userAPI.updateAddress(addressId, addressData);
      setAddresses(response.data.addresses);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Failed to update address:', error);
      return { success: false, error: error.response?.data };
    }
  };

  const deleteUserAddress = async (addressId) => {
    try {
      const response = await userAPI.deleteAddress(addressId);
      setAddresses(response.data.addresses);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Failed to delete address:', error);
      return { success: false, error: error.response?.data };
    }
  };

  const refreshUserData = () => {
    fetchUserProfile();
    // fetchWalletInfo();
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshUserData();
    } else {
      setUserProfile(null);
      setAddresses([]);
      // setWallet(null);
      setLoyalty(null);
    }
  }, [isAuthenticated, user]);

  const value = {
    userProfile,
    addresses,
    // wallet,
    loyalty,
    loading,
    updateProfile,
    addNewAddress,
    updateUserAddress,
    deleteUserAddress,
    refreshUserData,
    // fetchWalletInfo
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

