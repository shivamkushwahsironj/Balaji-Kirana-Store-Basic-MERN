// // src/utils/paymentAPI.js - ENHANCED SECURITY VERSION
// import axios from 'axios';

// const API_BASE_URL = 'http://localhost:5000/api';

// // ✅ Enhanced Razorpay Script Loader with Error Handling
// export const loadRazorpayScript = () => {
//   return new Promise((resolve, reject) => {
//     // Check if already loaded
//     if (window.Razorpay) {
//       console.log('✅ Razorpay SDK already loaded');
//       resolve(true);
//       return;
//     }

//     // Check if already loading
//     if (window.razorpayLoading) {
//       const checkInterval = setInterval(() => {
//         if (window.Razorpay) {
//           clearInterval(checkInterval);
//           resolve(true);
//         }
//       }, 100);
//       return;
//     }

//     window.razorpayLoading = true;
    
//     const script = document.createElement('script');
//     script.src = 'https://checkout.razorpay.com/v1/checkout.js';
//     script.async = true;
//     script.defer = true;
    
//     script.onload = () => {
//       console.log('✅ Razorpay SDK loaded successfully');
//       window.razorpayLoading = false;
      
//       // Verify Razorpay is properly initialized
//       if (typeof window.Razorpay === 'function') {
//         resolve(true);
//       } else {
//         reject(new Error('Razorpay not properly initialized'));
//       }
//     };
    
//     script.onerror = () => {
//       console.error('❌ Failed to load Razorpay SDK');
//       window.razorpayLoading = false;
//       reject(new Error('Failed to load payment gateway'));
//     };
    
//     // Add to document
//     document.body.appendChild(script);
    
//     // Timeout after 10 seconds
//     setTimeout(() => {
//       if (!window.Razorpay) {
//         reject(new Error('Razorpay loading timeout'));
//       }
//     }, 10000);
//   });
// };

// // ✅ Enhanced Payment Order Creation
// export const createPaymentOrder = async (orderData) => {
//   try {
//     const token = localStorage.getItem('authToken');
    
//     if (!token) {
//       throw new Error('Authentication required');
//     }

//     console.log('💳 Creating payment order:', orderData);
    
//     const response = await axios.post(`${API_BASE_URL}/payments/create-order`, orderData, {
//       headers: {
//         'Authorization': `Bearer ${token}`,
//         'Content-Type': 'application/json',
//         'X-Request-ID': generateRequestId()
//       },
//       timeout: 15000
//     });

//     if (!response.data.success) {
//       throw new Error(response.data.message || 'Payment order creation failed');
//     }

//     console.log('✅ Payment order created:', response.data.order.id);
//     return response.data;

//   } catch (error) {
//     console.error('❌ Create payment order error:', error);
    
//     // Enhanced error handling
//     if (error.code === 'ECONNABORTED') {
//       throw new Error('Payment gateway timeout. Please try again.');
//     } else if (error.response?.status === 401) {
//       throw new Error('Session expired. Please login again.');
//     } else if (error.response?.status === 400) {
//       throw new Error(error.response.data.message || 'Invalid payment request');
//     } else if (error.response?.status === 500) {
//       throw new Error('Payment service temporarily unavailable');
//     } else if (error.message.includes('Network Error')) {
//       throw new Error('Network connection failed. Please check your internet.');
//     } else {
//       throw new Error(error.response?.data?.message || 'Payment initialization failed');
//     }
//   }
// };

// // ✅ Enhanced Payment Verification
// export const verifyPayment = async (paymentData) => {
//   try {
//     const token = localStorage.getItem('authToken');
    
//     if (!token) {
//       throw new Error('Authentication required');
//     }

//     console.log('✅ Verifying payment:', paymentData.razorpay_payment_id);
    
//     const response = await axios.post(`${API_BASE_URL}/payments/verify`, paymentData, {
//       headers: {
//         'Authorization': `Bearer ${token}`,
//         'Content-Type': 'application/json',
//         'X-Request-ID': generateRequestId()
//       },
//       timeout: 10000
//     });

//     if (!response.data.success) {
//       throw new Error(response.data.message || 'Payment verification failed');
//     }

//     console.log('✅ Payment verified successfully');
//     return response.data;

//   } catch (error) {
//     console.error('❌ Payment verification error:', error);
    
//     if (error.response?.status === 400) {
//       throw new Error('Invalid payment signature');
//     } else if (error.response?.status === 409) {
//       throw new Error('Payment already processed');
//     } else {
//       throw new Error('Payment verification failed. Please contact support.');
//     }
//   }
// };

// // ✅ Payment Status Check
// export const getPaymentStatus = async (orderId) => {
//   try {
//     const token = localStorage.getItem('authToken');
    
//     const response = await axios.get(`${API_BASE_URL}/payments/status/${orderId}`, {
//       headers: {
//         'Authorization': `Bearer ${token}`,
//         'X-Request-ID': generateRequestId()
//       },
//       timeout: 8000
//     });

//     return response.data;

//   } catch (error) {
//     console.error('❌ Get payment status error:', error);
//     throw new Error('Failed to fetch payment status');
//   }
// };

// // ✅ Generate Unique Request ID for Tracking
// const generateRequestId = () => {
//   return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
// };

// // ✅ Validate Payment Data
// export const validatePaymentData = (paymentData) => {
//   const errors = [];
  
//   if (!paymentData.razorpay_order_id) {
//     errors.push('Order ID is required');
//   }
  
//   if (!paymentData.razorpay_payment_id) {
//     errors.push('Payment ID is required');
//   }
  
//   if (!paymentData.razorpay_signature) {
//     errors.push('Payment signature is required');
//   }
  
//   return errors;
// };

// // ✅ Check Razorpay Availability
// export const checkRazorpayAvailability = async () => {
//   try {
//     // Test Razorpay endpoint
//     const response = await fetch('https://api.razorpay.com/v1/health', {
//       method: 'HEAD',
//       mode: 'no-cors'
//     });
//     return true;
//   } catch (error) {
//     console.warn('⚠️ Razorpay API might be unavailable');
//     return false;
//   }
// };

// export default {
//   loadRazorpayScript,
//   createPaymentOrder,
//   verifyPayment,
//   getPaymentStatus,
//   validatePaymentData,
//   checkRazorpayAvailability
// };















import axios from 'axios';

// const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ✅ Enhanced Razorpay Script Loader
export const loadRazorpayScript = () => {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      console.log('✅ Razorpay SDK already loaded');
      resolve(true);
      return;
    }

    if (window.razorpayLoading) {
      const checkInterval = setInterval(() => {
        if (window.Razorpay) {
          clearInterval(checkInterval);
          resolve(true);
        }
      }, 100);
      return;
    }

    window.razorpayLoading = true;
    
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      console.log('✅ Razorpay SDK loaded successfully');
      window.razorpayLoading = false;
      
      if (typeof window.Razorpay === 'function') {
        resolve(true);
      } else {
        reject(new Error('Razorpay not properly initialized'));
      }
    };
    
    script.onerror = () => {
      console.error('❌ Failed to load Razorpay SDK');
      window.razorpayLoading = false;
      reject(new Error('Failed to load payment gateway'));
    };
    
    document.body.appendChild(script);
    
    // Timeout after 10 seconds
    setTimeout(() => {
      if (!window.Razorpay) {
        reject(new Error('Razorpay loading timeout'));
      }
    }, 10000);
  });
};

// ✅ Secure Payment Order Creation
export const createPaymentOrder = async (orderData) => {
  try {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
      throw new Error('Authentication required');
    }

    console.log('💳 Creating secure payment order...');
    
    const response = await axios.post(`${API_BASE_URL}/payments/create-order`, orderData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Request-ID': generateRequestId()
      },
      timeout: 15000
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Payment order creation failed');
    }

    console.log('✅ Secure payment order created');
    return response.data;

  } catch (error) {
    console.error('❌ Secure payment order error:', error);
    
    // Enhanced error handling
    const errorMap = {
      'ECONNABORTED': 'Payment gateway timeout. Please try again.',
      'ERR_NETWORK': 'Network connection failed. Please check your internet.',
      '401': 'Session expired. Please login again.',
      '400': error.response?.data?.message || 'Invalid payment request',
      '500': 'Payment service temporarily unavailable'
    };

    const errorCode = error.code || error.response?.status;
    throw new Error(errorMap[errorCode] || 'Payment initialization failed');
  }
};

// ✅ Secure Payment Verification
export const verifyPayment = async (paymentData) => {
  try {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
      throw new Error('Authentication required');
    }

    console.log('✅ Verifying secure payment...');
    
    const response = await axios.post(`${API_BASE_URL}/payments/verify`, paymentData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Request-ID': generateRequestId()
      },
      timeout: 10000
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Payment verification failed');
    }

    console.log('✅ Payment verified successfully');
    return response.data;

  } catch (error) {
    console.error('❌ Payment verification error:', error);
    throw new Error('Payment verification failed. Please contact support.');
  }
};

// ✅ Generate Unique Request ID
const generateRequestId = () => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// ✅ Validate Payment Data
export const validatePaymentData = (paymentData) => {
  const errors = [];
  
  if (!paymentData.razorpay_order_id) {
    errors.push('Order ID is required');
  }
  
  if (!paymentData.razorpay_payment_id) {
    errors.push('Payment ID is required');
  }
  
  if (!paymentData.razorpay_signature) {
    errors.push('Payment signature is required');
  }
  
  return errors;
};

export default {
  loadRazorpayScript,
  createPaymentOrder,
  verifyPayment,
  validatePaymentData
};