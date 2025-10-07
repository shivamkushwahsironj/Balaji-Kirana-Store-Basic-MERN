import axios from 'axios';
const API_BASE_URL = 'http://localhost:5000/api';

console.log('🎯 API Base URL:', API_BASE_URL);

// Create axios instances
const api = axios.create({
  baseURL: API_BASE_URL,
   withCredentials: true, 
  timeout: 10000,   
});

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export const testConnection = async () => {
  try {
    const response = await api.get('/health');
    return { 
      success: true, 
      data: response.data,
      message: 'Backend server is running correctly'
    };
  } catch (error) {
    let errorMessage = 'Cannot connect to backend server';
    if (error.code === 'ERR_NETWORK') {
      errorMessage = 'Network error: Backend server is not running or not accessible';
    } else if (error.response) {
      errorMessage = `Server responded with status: ${error.response.status}`;
    }
    
    return { 
      success: false, 
      error: errorMessage,
      details: error.message
    };
  }
};

export const isAuthenticated = () => {
  return !!(localStorage.getItem('authToken') && localStorage.getItem('user'));
};

export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export const setAuthTokens = (token, user) => {
  localStorage.setItem('authToken', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const clearAuthTokens = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
};

// ==================== CUSTOMER APIS ====================

export const authAPI = {
  sendOTP: (phone) => {
    console.log('📱 Sending OTP to:', phone);
    return api.post('/auth/otp', { phone });
  },
  verifyOTP: (phone, otp) => {
    console.log('🔐 Verifying OTP for:', phone);
    return api.post('/auth/verify', { phone, otp });
  },
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  addAddress: (data) => {
    console.log('📍 Adding address:', data);
    return api.post('/users/addresses', data);
  },
  updateAddress: (addressId, data) => api.put(`/users/addresses/${addressId}`, data),
  deleteAddress: (addressId) => api.delete(`/users/addresses/${addressId}`),
  getWallet: () => api.get('/users/wallet'),
  getLoyaltyInfo: () => api.get('/users/loyalty'),
};

export const productsAPI = {
  getProducts: (params = {}) => {
    console.log('🛍️ Fetching products with params:', params);
    return api.get('/products', { params });
  },
  getProductById: (id) => {
    console.log('📦 Fetching product:', id);
    return api.get(`/products/${id}`);
  },
  searchProducts: (query) => {
    console.log('🔍 Searching products:', query);
    return api.get('/products/search', { params: { q: query } });
  },
};

// src/utils/api.js - CORRECTED
export const cartAPI = {
  getCart: () => {
    console.log('🛒 Fetching cart');
    return api.get('/cart');
  },
  addToCart: (data) => {
    console.log('➕ Adding to cart:', data);
    return api.post('/cart/items', data);
  },
  updateCartItem: (productId, variantId, quantity) => {
    console.log('✏️ Updating cart item:', { 
      productId, // ✅ Now it's actual string ID
      variantId, 
      quantity 
    });
    // ✅ CORRECTED: Now productId is proper string
    return api.put(`/cart/items/${productId}/${variantId}`, { quantity });
  },
  removeFromCart: (productId, variantId) => {
    console.log('🗑️ Removing from cart:', { 
      productId, // ✅ Now it's actual string ID
      variantId 
    });
    // ✅ CORRECTED: Now productId is proper string
    return api.delete(`/cart/items/${productId}/${variantId}`);
  },
  clearCart: () => {
    console.log('🧹 Clearing cart');
    return api.delete('/cart/clear');
  },
};


export const ordersAPI = {
  createOrder: (data) => {
    console.log('📦 Creating order:', data);
    return api.post('/orders', data);
  },
  getUserOrders: () => api.get('/orders/my-orders'),
  getOrder: (id) => api.get(`/orders/${id}`),
  getOrderHistory: (params = {}) => api.get('/orders/history', { params }),
};

export const paymentAPI = {
  createOrder: (data) => {
    console.log('💳 Creating payment order:', data);
    return api.post('/payments/create-order', data);
  },
  verifyPayment: (data) => {
    console.log('✅ Verifying payment:', data);
    return api.post('/payments/verify', data);
  },
  getStatus: (orderId) => api.get(`/payments/status/${orderId}`),
};

// ==================== ADMIN APIS ====================

export const adminAPI = {
  login: (credentials) => {
    console.log('🔐 Admin login attempt:', credentials.email);
    return apiClient.post('/admin/login', credentials);
  },
  getDashboardStats: () => {
    console.log('📊 Fetching admin dashboard stats');
    return apiClient.get('/admin/dashboard/stats');
  },
  getOrders: (params = {}) => {
    console.log('📋 Fetching admin orders with params:', params);
    return apiClient.get('/admin/orders', { params });
  },
  getOrderDetails: (orderId) => {
    console.log('📦 Fetching admin order details:', orderId);
    return apiClient.get(`/admin/orders/${orderId}`);
  },
  updateOrderStatus: (orderId, data) => {
    console.log('🔄 Updating order status:', { orderId, data });
    return apiClient.patch(`/admin/orders/${orderId}/status`, data);
  },
};

// Existing imports...



export default {
  testConnection,
  isAuthenticated,
  getCurrentUser,
  setAuthTokens,
  clearAuthTokens,
  authAPI,
  userAPI,
  productsAPI,
  cartAPI,
  ordersAPI,
  paymentAPI,
  adminAPI,
  api,
  apiClient
};
