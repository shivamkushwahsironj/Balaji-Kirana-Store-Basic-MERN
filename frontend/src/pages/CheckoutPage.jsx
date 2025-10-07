import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI, paymentAPI, userAPI, productsAPI, cartAPI } from '../utils/api';

const CheckoutPage = () => {
  const { cart, refreshCart } = useCart();
  const { userProfile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [paymentAttempts, setPaymentAttempts] = useState(0);

  // Address Management State
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [userAddresses, setUserAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    name: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    type: 'home'
  });

  // Checkout form state
  const [checkoutData, setCheckoutData] = useState({
    addressId: '',
    deliverySlot: '',
    paymentMethod: 'upi',
    couponCode: '',
    notes: ''
  });

  // ✅ Load addresses and Razorpay
  useEffect(() => {
    console.log('🔄 CheckoutPage mounted');
    loadUserAddresses();
    loadRazorpay();
  }, []);

  // ✅ Debug cart items
  useEffect(() => {
    if (cart?.items) {
      console.log('🛒 CURRENT CART ANALYSIS:');
      cart.items.forEach((item, index) => {
        console.log(`Item ${index}:`, {
          productId: item.productId,
          productIdType: typeof item.productId,
          variantId: item.variantId,
          name: item.productSnapshot?.name,
          isValid: !!item.productId && item.productId !== 'null'
        });
      });
    }
  }, [cart]);

  // ✅ Load addresses when userProfile changes
  useEffect(() => {
    if (userProfile?._id) {
      loadUserAddresses();
    }
  }, [userProfile]);

  // ✅ Load user addresses
  const loadUserAddresses = async () => {
    try {
      console.log('📍 Loading addresses...');
      const profileResponse = await userAPI.getProfile();

      if (profileResponse.data.success && profileResponse.data.user?.addresses) {
        const addresses = profileResponse.data.user.addresses;
        console.log('✅ Addresses loaded:', addresses.length);
        setUserAddresses(addresses);

        // Auto-select first address
        if (addresses.length > 0 && !checkoutData.addressId) {
          const defaultAddress = addresses.find(addr => addr.isDefault) || addresses[0];
          setCheckoutData(prev => ({
            ...prev,
            addressId: defaultAddress._id
          }));
        }
      } else {
        setUserAddresses([]);
      }
    } catch (error) {
      console.error('❌ Failed to load addresses:', error);
      if (userProfile?.addresses) {
        setUserAddresses(userProfile.addresses);
      }
    }
  };

  // ✅ Load Razorpay SDK
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        setRazorpayLoaded(true);
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        console.log('✅ Razorpay SDK loaded');
        setRazorpayLoaded(true);
        resolve(true);
      };
      script.onerror = () => {
        console.error('❌ Failed to load Razorpay SDK');
        setError('Payment gateway failed to load. Please refresh the page.');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  // ✅ Add new address
  const handleAddAddress = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('📍 Saving address...');
      const response = await userAPI.addAddress(newAddress);

      if (response.data.success) {
        // Reload addresses
        const profileResponse = await userAPI.getProfile();
        if (profileResponse.data.success && profileResponse.data.user?.addresses) {
          const updatedAddresses = profileResponse.data.user.addresses;
          setUserAddresses(updatedAddresses);

          // Auto-select new address
          const newAddressId = response.data.address?._id;
          if (newAddressId) {
            setCheckoutData(prev => ({ ...prev, addressId: newAddressId }));
          }
        }

        // Reset form
        setShowAddressForm(false);
        setNewAddress({
          name: '', line1: '', line2: '', city: '', state: '', pincode: '', phone: '', type: 'home'
        });

        console.log('✅ Address saved successfully!');
      }
    } catch (error) {
      console.error('❌ Failed to add address:', error);
      setError(`Address save failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Clear invalid cart items
  const clearInvalidCartItems = async () => {
    try {
      console.log('🧹 Clearing invalid cart items...');

      if (!cart?.items) return;

      const invalidItems = cart.items.filter(item =>
        !item.productId || item.productId === 'null' || item.productId === 'undefined'
      );

      console.log(`🗑️ Found ${invalidItems.length} invalid items to remove`);

      // Remove invalid items
      for (const item of invalidItems) {
        try {
          await cartAPI.removeFromCart(item.productId || 'temp', item.variantId || 'default');
          console.log('✅ Removed invalid item:', item.productSnapshot?.name);
        } catch (error) {
          console.log('⚠️ Could not remove item:', error);
        }
      }

      await refreshCart();
      console.log('✅ Cart cleaned successfully');

    } catch (error) {
      console.error('❌ Cart cleanup failed:', error);
      throw error;
    }
  };

  // const prepareOrderData = () => {
  //   if (!cart || !cart.items || cart.items.length === 0) {
  //     throw new Error('Cart is empty');
  //   }

  //   console.log('🔍 Debug Cart Items:', cart.items);

  //   // ✅ IMPROVED VALIDATION - Object productId ko handle karo
  //   const validItems = cart.items.filter(item => {
  //     let productId = item.productId;

  //     // ✅ OBJECT CHECK - Agar productId object hai toh _id extract karo
  //     if (productId && typeof productId === 'object' && productId._id) {
  //       productId = productId._id;
  //       console.log('🔄 Converted object productId to string:', productId);
  //     }

  //     const isValid = productId &&
  //       productId !== 'null' &&
  //       productId !== 'undefined' &&
  //       typeof productId === 'string' &&
  //       productId.length > 5;

  //     if (!isValid) {
  //       console.warn('🚨 Removing invalid cart item:', {
  //         name: item.productSnapshot?.name,
  //         productId: item.productId,
  //         type: typeof item.productId,
  //         converted: productId
  //       });
  //     }

  //     return isValid;
  //   });

  //   if (validItems.length === 0) {
  //     throw new Error('No valid items in cart. Please add products again.');
  //   }

  //   console.log('✅ Valid items for order:', validItems.length);

  //   const orderItems = validItems.map((item) => {
  //     let productId = item.productId;

  //     // ✅ CONVERT object productId to string
  //     if (productId && typeof productId === 'object' && productId._id) {
  //       productId = productId._id;
  //     }

  //     return {
  //       productId: productId, // ✅ Now it's proper string
  //       variantId: item.variantId || 'default',
  //       quantity: item.quantity || 1
  //     };
  //   });

  //   // Validate address
  //   if (!checkoutData.addressId) {
  //     throw new Error('Please select a delivery address');
  //   }

  //   const orderData = {
  //     addressId: checkoutData.addressId,
  //     deliverySlot: checkoutData.deliverySlot || '10:00-12:00',
  //     paymentMethod: checkoutData.paymentMethod || 'upi',
  //     couponCode: checkoutData.couponCode || '',
  //     notes: checkoutData.notes || '',
  //     items: orderItems
  //   };

  //   console.log('📦 Final Order Data:', orderData);
  //   return orderData;
  // };

  // ✅ Create order in database
  // const createOrderInDB = async (orderData) => {
  //   try {
  //     console.log('📦 Creating order in database...');

  //     const response = await ordersAPI.createOrder(orderData);

  //     if (!response.data.success) {
  //       console.error('❌ Order creation failed response:', response.data);
  //       throw new Error(response.data.message || 'Failed to create order');
  //     }

  //     console.log('✅ Order created successfully:', response.data);
  //     return response.data;
  //   } catch (error) {
  //     console.error('❌ Order creation failed:', error);

  //     if (error.response?.data?.message) {
  //       throw new Error(`Order failed: ${error.response.data.message}`);
  //     } else if (error.response?.data?.errors) {
  //       const errorMessages = error.response.data.errors.join(', ');
  //       throw new Error(`Order validation failed: ${errorMessages}`);
  //     } else if (error.response?.status === 400) {
  //       throw new Error('Invalid order data. Please check your cart items.');
  //     } else {
  //       throw new Error('Order creation failed. Please try again.');
  //     }
  //   }
  // };

  const prepareOrderData = () => {
  if (!cart || !cart.items || cart.items.length === 0) {
    throw new Error('Cart is empty');
  }

  console.log('🛒 RAW CART ITEMS:', cart.items);

  // ✅ CRITICAL FIX: ProductId ko properly extract karein
  const orderItems = cart.items.map((item) => {
    let productId = item.productId;
    
    // Agar productId object hai toh _id extract karein
    if (productId && typeof productId === 'object') {
      productId = productId._id;
      console.log('🔄 Extracted productId from object:', productId);
    }
    
    // Final validation
    if (!productId || typeof productId !== 'string') {
      console.error('❌ Invalid productId:', productId);
      throw new Error(`Invalid product for: ${item.productSnapshot?.name}`);
    }

    return {
      productId: productId,
      variantId: item.variantId || 'default',
      quantity: item.quantity || 1
    };
  });

  console.log('✅ PROCESSED ORDER ITEMS:', orderItems);

  // Validate address
  if (!checkoutData.addressId) {
    throw new Error('Please select a delivery address');
  }

  const orderData = {
    addressId: checkoutData.addressId,
    deliverySlot: checkoutData.deliverySlot || '10:00-12:00',
    paymentMethod: checkoutData.paymentMethod || 'upi',
    couponCode: checkoutData.couponCode || '',
    notes: checkoutData.notes || '',
    items: orderItems
  };

  console.log('📦 FINAL ORDER DATA FOR API:', orderData);
  return orderData;
};

  const createOrderInDB = async (orderData) => {
  try {
    console.log('📦 Creating order in database...');
    console.log('📤 Sending order data:', JSON.stringify(orderData, null, 2));

    // ✅ Token check karein
    const token = localStorage.getItem('authToken');
    console.log('🔐 Auth Token exists:', !!token);
    
    if (!token) {
      throw new Error('User not authenticated');
    }

    const response = await ordersAPI.createOrder(orderData);
    console.log('✅ Order API Response:', response);

    if (!response.data.success) {
      console.error('❌ Order creation failed response:', response.data);
      throw new Error(response.data.message || 'Failed to create order');
    }

    console.log('✅ Order created successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Order creation failed DETAILED:', {
      error: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers,
      config: error.config
    });

    // Specific error messages
    if (error.response?.data?.message) {
      throw new Error(`Order failed: ${error.response.data.message}`);
    } else if (error.response?.data?.errors) {
      const errorMessages = error.response.data.errors.join(', ');
      throw new Error(`Order validation failed: ${errorMessages}`);
    } else if (error.response?.status === 400) {
      throw new Error('Invalid order data. Please check your cart items.');
    } else if (error.response?.status === 401) {
      throw new Error('Session expired. Please login again.');
    } else if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.');
    } else {
      throw new Error('Order creation failed. Please try again.');
    }
  }
};

  // ✅ SECURE RAZORPAY PAYMENT PROCESSING

  // const processOnlinePayment = async () => {
  //   if (!razorpayLoaded) {
  //     throw new Error('Payment gateway is initializing. Please wait...');
  //   }

  //   if (paymentAttempts >= 3) {
  //     throw new Error('Too many payment attempts. Please try again later.');
  //   }

  //   try {
  //     // Step 1: Prepare and validate order data
  //     const orderData = prepareOrderData();
  //     console.log('📦 Step 1: Creating order in database...');

  //     // Step 2: Create order in database
  //     const orderResponse = await createOrderInDB(orderData);
  //     const { orderId, orderNumber, summary } = orderResponse;

  //     console.log('💳 Step 2: Creating Razorpay payment order...');

  //     // Step 3: Create Razorpay order
  //     const paymentResponse = await paymentAPI.createOrder({
  //       orderId: orderId,
  //       amount: summary.grandTotal,
  //       paymentMethod: checkoutData.paymentMethod
  //     });

  //     if (!paymentResponse.data.success) {
  //       throw new Error(paymentResponse.data.message || 'Payment initialization failed');
  //     }

  //     const { order: razorpayOrder, key } = paymentResponse.data;

  //     // ✅ SECURE RAZORPAY CONFIGURATION
  //     const options = {
  //       key: key,
  //       amount: razorpayOrder.amount,
  //       currency: razorpayOrder.currency,
  //       name: "Kirana Store",
  //       description: `Order #${orderNumber}`,
  //       order_id: razorpayOrder.id,
  //       handler: async (response) => {
  //         try {
  //           console.log('🔄 Payment successful, verifying...', response);

  //           // Step 4: Verify payment signature (SECURITY CHECK)
  //           const verifyResponse = await paymentAPI.verifyPayment({
  //             razorpay_order_id: response.razorpay_order_id,
  //             razorpay_payment_id: response.razorpay_payment_id,
  //             razorpay_signature: response.razorpay_signature
  //           });

  //           if (verifyResponse.data.success) {
  //             console.log('✅ Payment verified successfully');

  //             // Clear cart and show success
  //             await refreshCart();
  //             setPaymentAttempts(0);

  //             // Redirect to success page
  //             navigate('/order-confirmation', {
  //               state: {
  //                 orderId: orderId,
  //                 orderNumber: orderNumber,
  //                 paymentSuccess: true,
  //                 amount: summary.grandTotal,
  //                 paymentId: response.razorpay_payment_id,
  //                 paymentMethod: checkoutData.paymentMethod,
  //                 timestamp: new Date().toISOString()
  //               },
  //               replace: true
  //             });
  //           } else {
  //             throw new Error(verifyResponse.data.message || 'Payment verification failed');
  //           }
  //         } catch (verifyError) {
  //           console.error('❌ Payment verification error:', verifyError);
  //           setPaymentAttempts(prev => prev + 1);
  //           setError('Payment verification failed. Please contact support with your payment ID.');
  //           setLoading(false);
  //         }
  //       },
  //       prefill: {
  //         name: userProfile?.name?.trim() || 'Customer',
  //         email: userProfile?.email?.trim() || '',
  //         contact: userProfile?.phone?.trim() || ''
  //       },
  //       theme: {
  //         color: "#0f9d58"
  //       },
  //       modal: {
  //         ondismiss: () => {
  //           console.log('❌ Payment modal dismissed by user');
  //           setLoading(false);
  //           setError('Payment was cancelled. You can try again.');
  //         },
  //         escape: true,
  //         backdropclose: false
  //       },
  //       retry: {
  //         enabled: false
  //       },
  //       notes: {
  //         orderNumber: orderNumber,
  //         customerName: userProfile?.name || 'Customer'
  //       }
  //     };

  //     console.log('🎯 Opening Razorpay payment modal...');
  //     const rzp = new window.Razorpay(options);

  //     // Handle payment failures
  //     rzp.on('payment.failed', (response) => {
  //       console.error('❌ Payment failed:', response.error);
  //       setPaymentAttempts(prev => prev + 1);

  //       const errorMap = {
  //         'BAD_REQUEST_ERROR': 'Invalid payment details',
  //         'AUTHENTICATION_ERROR': 'Bank authentication failed',
  //         'PAYMENT_CANCELLED': 'Payment was cancelled',
  //         'NETWORK_ERROR': 'Network connection failed',
  //         'DEFAULT': 'Payment failed. Please try another method.'
  //       };

  //       const errorMessage = errorMap[response.error.code] || errorMap['DEFAULT'];
  //       setError(`${errorMessage}: ${response.error.description}`);
  //       setLoading(false);
  //     });

  //     // Open payment modal
  //     rzp.open();

  //   } catch (error) {
  //     console.error('❌ Payment processing error:', error);

  //     if (error.message.includes('Variant') || error.message.includes('Product issue')) {
  //       await refreshCart();
  //       throw new Error(`${error.message} Your cart has been updated with current product information.`);
  //     }

  //     throw error;
  //   }
  // };

  // ✅ FIXED: Payment failure handling - NO CART CHANGES

// Temporary test function - CheckoutPage mein add karein
const testOrderCreation = async () => {
  const testOrderData = {
    addressId: checkoutData.addressId,
    deliverySlot: '10:00-12:00',
    paymentMethod: 'cod',
    items: [
      {
        productId: '68e2287fad307a16f87d4265', // Wheat Flour product ID
        variantId: 'var1',
        quantity: 1
      }
    ]
  };

  console.log('🧪 TEST Order Data:', testOrderData);
  
  try {
    const result = await createOrderInDB(testOrderData);
    console.log('✅ TEST Order Success:', result);
  } catch (error) {
    console.error('❌ TEST Order Failed:', error);
  }
};

// UI mein test button add karein (temporary)
<button 
  onClick={testOrderCreation}
  className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
>
  Test Order Creation
</button>

  const processOnlinePayment = async () => {
    if (!razorpayLoaded) {
      throw new Error('Payment gateway is initializing. Please wait...');
    }

    if (paymentAttempts >= 3) {
      throw new Error('Too many payment attempts. Please try again later.');
    }

    try {
      const orderData = prepareOrderData();
      console.log('📦 Step 1: Creating order in database...');

      const orderResponse = await createOrderInDB(orderData);
      const { orderId, orderNumber, summary } = orderResponse;

      console.log('💳 Step 2: Creating Razorpay payment order...');

      const paymentResponse = await paymentAPI.createOrder({
        orderId: orderId,
        amount: summary.grandTotal,
        paymentMethod: checkoutData.paymentMethod
      });

      if (!paymentResponse.data.success) {
        throw new Error(paymentResponse.data.message || 'Payment initialization failed');
      }

      const { order: razorpayOrder, key } = paymentResponse.data;

      const options = {
        key: key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "Kirana Store",
        description: `Order #${orderNumber}`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            console.log('🔄 Payment successful, verifying...', response);

            const verifyResponse = await paymentAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verifyResponse.data.success) {
              console.log('✅ Payment verified successfully');

              // ✅ SUCCESS: Clear cart from backend
              try {
                await clearCart(); // Backend se cart clear karo
                console.log('✅ Cart cleared after successful payment');
              } catch (cartError) {
                console.log('⚠️ Cart clear issue (manual clear needed):', cartError);
              }

              setPaymentAttempts(0);

              // ✅ SUCCESS REDIRECT
              navigate('/order-confirmation', {
                state: {
                  orderId: orderId,
                  orderNumber: orderNumber,
                  paymentSuccess: true,
                  amount: summary.grandTotal,
                  paymentId: response.razorpay_payment_id,
                  paymentMethod: checkoutData.paymentMethod,
                  timestamp: new Date().toISOString()
                },
                replace: true
              });
            } else {
              throw new Error(verifyResponse.data.message || 'Payment verification failed');
            }
          } catch (verifyError) {
            console.error('❌ Payment verification error:', verifyError);
            setPaymentAttempts(prev => prev + 1);

            // ❌ FAILURE: Cart ko AS-IS rakho, kuch mat karo
            console.log('🚫 Payment failed - cart preserved as-is');
            setError('Payment verification failed. Your cart has been preserved. Please try again.');
            setLoading(false);
          }
        },
        prefill: {
          name: userProfile?.name?.trim() || 'Customer',
          email: userProfile?.email?.trim() || '',
          contact: userProfile?.phone?.trim() || ''
        },
        theme: { color: "#0f9d58" },
        modal: {
          ondismiss: () => {
            console.log('❌ Payment modal dismissed by user');
            setLoading(false);
            // ❌ USER CANCELLED: Cart ko AS-IS rakho
            console.log('🚫 Payment cancelled - cart preserved as-is');
            setError('Payment was cancelled. Your cart has been preserved.');
          },
          escape: true,
          backdropclose: false
        }
      };

      console.log('🎯 Opening Razorpay payment modal...');
      const rzp = new window.Razorpay(options);

      rzp.on('payment.failed', (response) => {
        console.error('❌ Payment failed:', response.error);
        setPaymentAttempts(prev => prev + 1);

        // ❌ PAYMENT FAILED: Cart ko AS-IS rakho
        console.log('🚫 Payment failed - cart preserved as-is');

        const errorMap = {
          'BAD_REQUEST_ERROR': 'Invalid payment details',
          'AUTHENTICATION_ERROR': 'Bank authentication failed',
          'PAYMENT_CANCELLED': 'Payment was cancelled',
          'NETWORK_ERROR': 'Network connection failed',
          'DEFAULT': 'Payment failed. Please try another method.'
        };

        const errorMessage = errorMap[response.error.code] || errorMap['DEFAULT'];
        setError(`${errorMessage}: ${response.error.description}. Your cart has been preserved.`);
        setLoading(false);
      });

      rzp.open();

    } catch (error) {
      console.error('❌ Payment processing error:', error);

      // ❌ ORDER CREATION FAILED: Cart ko AS-IS rakho
      console.log('🚫 Order creation failed - cart preserved as-is');

      if (error.message.includes('Variant') || error.message.includes('Product issue')) {
        // Only refresh cart if product data issue hai
        await refreshCart();
        throw new Error(`${error.message} Your cart has been updated with current product information.`);
      }

      throw error;
    }
  };
  // ✅ MAIN PAYMENT PROCESSING FUNCTION
  const processPayment = async () => {
    setLoading(true);
    setError('');

    try {
      // Clean cart first
      await clearInvalidCartItems();

      // Prepare and process order
      const orderData = prepareOrderData();

      // Process payment based on method
      if (checkoutData.paymentMethod === 'cod') {
        // For COD - direct order creation
        const orderResponse = await createOrderInDB(orderData);
        const { orderId, orderNumber, summary } = orderResponse;

        await refreshCart();

        navigate('/order-confirmation', {
          state: {
            orderId: orderId,
            orderNumber: orderNumber,
            paymentSuccess: true,
            amount: summary.grandTotal,
            paymentMethod: 'cod',
            timestamp: new Date().toISOString()
          },
          replace: true
        });
      } else {
        // For online payments - Razorpay
        await processOnlinePayment();
      }

    } catch (error) {
      console.error('❌ Payment processing failed:', error);
      setError(error.message || 'Payment processing failed. Please try again.');
      setLoading(false);
    }
  };
  // Input handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCheckoutData(prev => ({ ...prev, [name]: value }));
  };

  const handleNewAddressChange = (e) => {
    const { name, value } = e.target;
    setNewAddress(prev => ({ ...prev, [name]: value }));
  };

  // Address List Component
  const AddressList = () => {
    if (userAddresses.length === 0) {
      return (
        <div className="text-center py-6 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
          <p className="text-lg font-medium">No addresses saved</p>
          <p className="text-sm mt-1">Add your first address below</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {userAddresses.map((address) => (
          <div
            key={address._id}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${checkoutData.addressId === address._id
                ? 'border-green-500 bg-green-50 shadow-lg scale-[1.02]'
                : 'border-gray-200 hover:border-green-300 hover:bg-green-25'
              }`}
            onClick={() => {
              setCheckoutData(prev => ({ ...prev, addressId: address._id }));
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <strong className="text-gray-900 text-lg font-semibold">{address.name}</strong>
                  {address.isDefault && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                      Default
                    </span>
                  )}
                  <span className="text-gray-500 text-sm capitalize">({address.type})</span>
                </div>
                <p className="text-gray-800 font-medium">{address.line1}</p>
                {address.line2 && <p className="text-gray-700">{address.line2}</p>}
                <p className="text-gray-700 mt-1">{address.city}, {address.state} - {address.pincode}</p>
                <p className="text-gray-600 text-sm mt-2 flex items-center gap-1">
                  <span>📞</span>
                  <span>{address.phone}</span>
                </p>
              </div>

              {checkoutData.addressId === address._id && (
                <div className="flex items-center text-green-600 font-bold ml-4">
                  <span className="text-2xl">✓</span>
                  <span className="ml-1 text-sm hidden sm:block">SELECTED</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render loading state
  if (!cart) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading cart...</div>
      </div>
    );
  }

  // Render empty cart
  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some items to proceed with checkout</p>
          <button
            onClick={() => navigate('/')}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // ✅ TEMPORARY DEBUG - Cart items check karo
  useEffect(() => {
    if (cart?.items) {
      console.log('🛒 CART ITEMS ANALYSIS:');
      cart.items.forEach((item, index) => {
        console.log(`Item ${index}:`, {
          name: item.productSnapshot?.name,
          productId: item.productId,
          productIdType: typeof item.productId,
          productIdValue: item.productId?._id || 'No _id',
          isValid: !!item.productId && (typeof item.productId === 'string' || !!item.productId._id)
        });
      });
    }
  }, [cart]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Cart Cleanup Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-800 font-semibold">⚠️ Important</p>
              <p className="text-yellow-600 text-sm">Ensure your cart items are valid before payment</p>
            </div>
            <button
              onClick={clearInvalidCartItems}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm font-medium"
            >
              🧹 Clean Cart
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Order Details */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 pb-3 border-b border-gray-200">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                {cart.items.map((item, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <img
                      src={item.productSnapshot?.image || '/placeholder.jpg'}
                      alt={item.productSnapshot?.name}
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.productSnapshot?.name}</h4>
                      <p className="text-sm text-gray-600">{item.productSnapshot?.packSize}</p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <div className="font-semibold text-green-600">
                      ₹{(item.priceAtAdd * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Summary */}
              <div className="border-t border-gray-200 pt-4 space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>₹{cart.summary?.subtotal?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping:</span>
                  <span>₹{cart.summary?.shipping?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax:</span>
                  <span>₹{cart.summary?.tax?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Discount:</span>
                  <span>-₹{cart.summary?.discount?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-gray-900 border-t border-gray-200 pt-3">
                  <span>Total:</span>
                  <span className="text-green-600">₹{cart.summary?.grandTotal?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </div>

            {/* Delivery Address Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Delivery Address</h2>

              <AddressList />

              <button
                type="button"
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors font-medium mt-4"
              >
                {showAddressForm ? 'Cancel' : '+ Add New Address'}
              </button>

              {showAddressForm && (
                <form onSubmit={handleAddAddress} className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="text-lg font-medium text-gray-800 mb-4">Add New Address</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input
                      type="text"
                      name="name"
                      placeholder="Full Name"
                      value={newAddress.name}
                      onChange={handleNewAddressChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone Number"
                      value={newAddress.phone}
                      onChange={handleNewAddressChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <input
                    type="text"
                    name="line1"
                    placeholder="Address Line 1"
                    value={newAddress.line1}
                    onChange={handleNewAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent mb-4"
                    required
                  />

                  <input
                    type="text"
                    name="line2"
                    placeholder="Address Line 2 (Optional)"
                    value={newAddress.line2}
                    onChange={handleNewAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent mb-4"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <input
                      type="text"
                      name="city"
                      placeholder="City"
                      value={newAddress.city}
                      onChange={handleNewAddressChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                    <input
                      type="text"
                      name="state"
                      placeholder="State"
                      value={newAddress.state}
                      onChange={handleNewAddressChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                    <input
                      type="text"
                      name="pincode"
                      placeholder="Pincode"
                      value={newAddress.pincode}
                      onChange={handleNewAddressChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div className="flex gap-6 mb-4">
                    {['home', 'work', 'other'].map(type => (
                      <label key={type} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          value={type}
                          checked={newAddress.type === type}
                          onChange={handleNewAddressChange}
                          className="text-green-600 focus:ring-green-500"
                        />
                        <span className="text-gray-700 capitalize">{type}</span>
                      </label>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 rounded-lg font-semibold transition-colors ${loading
                        ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                  >
                    {loading ? 'Saving Address...' : 'Save Address'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column - Checkout Options */}
          <div className="space-y-6">
            {/* Delivery Slot */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Delivery Slot</h2>
              <select
                name="deliverySlot"
                value={checkoutData.deliverySlot}
                onChange={handleInputChange}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">Select Delivery Slot</option>
                <option value="10:00-12:00">10:00 AM - 12:00 PM</option>
                <option value="12:00-14:00">12:00 PM - 2:00 PM</option>
                <option value="14:00-16:00">2:00 PM - 4:00 PM</option>
                <option value="16:00-18:00">4:00 PM - 6:00 PM</option>
                <option value="18:00-20:00">6:00 PM - 8:00 PM</option>
              </select>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { value: 'upi', label: 'UPI', icon: '📱' },
                  { value: 'card', label: 'Credit/Debit Card', icon: '💳' },
                  { value: 'netbanking', label: 'Net Banking', icon: '🏦' },
                  { value: 'wallet', label: 'Wallet', icon: '👛' },
                  { value: 'cod', label: 'Cash on Delivery', icon: '💰' }
                ].map(method => (
                  <label key={method.value} className="flex items-center space-x-3 p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-all">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={checkoutData.paymentMethod === method.value}
                      onChange={handleInputChange}
                      className="text-green-600 focus:ring-green-500"
                    />
                    <span className="text-xl">{method.icon}</span>
                    <span className="font-medium text-gray-700">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Additional Notes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Additional Notes (Optional)</h2>
              <textarea
                name="notes"
                value={checkoutData.notes}
                onChange={handleInputChange}
                placeholder="Any special delivery instructions..."
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Place Order Button */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <button
                onClick={processPayment}
                disabled={loading || !checkoutData.addressId}
                className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${loading || !checkoutData.addressId
                    ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                    : 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                  }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing Payment...</span>
                  </div>
                ) : checkoutData.paymentMethod === 'cod' ? (
                  `Place COD Order - ₹${cart.summary?.grandTotal?.toFixed(2) || '0.00'}`
                ) : (
                  `Pay Now - ₹${cart.summary?.grandTotal?.toFixed(2) || '0.00'}`
                )}
              </button>

              {!checkoutData.addressId && (
                <div className="text-center mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm font-medium">
                    ⚠️ Please select a delivery address to continue
                  </p>
                </div>
              )}

              {/* Payment Security Notice */}
              <div className="mt-3 text-center">
                <p className="text-xs text-gray-500">
                  🔒 Secure payment powered by Razorpay
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;