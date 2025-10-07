import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ordersAPI } from '../utils/api';

const OrderConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ✅ SAFE data extraction with defaults
  const { 
    orderId, 
    orderNumber, 
    paymentSuccess = false, 
    amount = 0, 
    paymentId = '', 
    paymentMethod = 'upi',
    timestamp = new Date().toISOString() 
  } = location.state || {};

  useEffect(() => {
    if (!orderId) {
      console.log('❌ No orderId found, redirecting to home...');
      navigate('/');
      return;
    }

    const fetchOrderDetails = async () => {
      try {
        console.log('📦 Fetching order details for:', orderId);
        const response = await ordersAPI.getOrder(orderId);
        
        if (response.data.success) {
          setOrderDetails(response.data.order);
        } else {
          setError('Failed to load order details');
        }
      } catch (error) {
        console.error('❌ Error fetching order details:', error);
        setError('Could not load order information');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId, navigate]);

  // ✅ Safe data access functions
  const getOrderNumber = () => {
    return orderNumber || orderDetails?.orderNumber || 'N/A';
  };

  const getTotalAmount = () => {
    return amount || orderDetails?.summary?.grandTotal || 0;
  };

  const getFormattedDate = () => {
    try {
      return new Date(timestamp || orderDetails?.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return new Date().toLocaleDateString('en-IN');
    }
  };

  const getPaymentMethodText = () => {
    const method = paymentMethod || orderDetails?.payment?.method;
    switch (method) {
      case 'cod': return 'Cash on Delivery';
      case 'upi': return 'UPI';
      case 'card': return 'Credit/Debit Card';
      case 'netbanking': return 'Net Banking';
      case 'wallet': return 'Wallet';
      default: return method || 'Online Payment';
    }
  };

  if (!orderId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Invalid Order</h2>
          <p className="text-gray-600 mb-6">Please place an order first</p>
          <Link 
            to="/" 
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold inline-block"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-red-600">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-red-800 mb-4">Error Loading Order</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <Link 
            to="/orders" 
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold inline-block mr-4"
          >
            View Orders
          </Link>
          <Link 
            to="/" 
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold inline-block"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Success Header */}
        <div className="text-center mb-8">
          {paymentSuccess ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-green-600">✓</span>
              </div>
              <h1 className="text-3xl font-bold text-green-800 mb-2">Order Confirmed!</h1>
              <p className="text-green-600">Thank you for your purchase. Your order has been successfully placed.</p>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-yellow-600">⏳</span>
              </div>
              <h1 className="text-3xl font-bold text-yellow-800 mb-2">Order Processing</h1>
              <p className="text-yellow-600">Your order has been received and is being processed.</p>
            </div>
          )}
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Details</h2>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Order Number:</span>
              <span className="font-semibold">{getOrderNumber()}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Order Date:</span>
              <span className="font-semibold">{getFormattedDate()}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Method:</span>
              <span className="font-semibold capitalize">{getPaymentMethodText()}</span>
            </div>

            {paymentId && (
              <div className="flex justify-between">
                <span className="text-gray-600">Transaction ID:</span>
                <span className="font-mono text-sm text-gray-700">{paymentId}</span>
              </div>
            )}

            <div className="flex justify-between text-lg font-semibold border-t border-gray-200 pt-3">
              <span>Total Amount:</span>
              <span className="text-green-600">₹{getTotalAmount().toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Information */}
        {orderDetails?.address && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Delivery Information</h2>
            
            <div className="space-y-2">
              <p><strong>Name:</strong> {orderDetails.address.name || 'N/A'}</p>
              <p><strong>Address:</strong> {orderDetails.address.line1 || ''} {orderDetails.address.line2 || ''}</p>
              <p><strong>City:</strong> {orderDetails.address.city || 'N/A'}, {orderDetails.address.state || 'N/A'} - {orderDetails.address.pincode || 'N/A'}</p>
              <p><strong>Phone:</strong> {orderDetails.address.phone || 'N/A'}</p>
              
              {orderDetails.deliverySlot && (
                <p><strong>Delivery Slot:</strong> {orderDetails.deliverySlot}</p>
              )}
            </div>
          </div>
        )}

        {/* Order Items */}
        {orderDetails?.items && orderDetails.items.length > 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Items</h2>
            
            <div className="space-y-4">
              {orderDetails.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <img 
                    src={item.productSnapshot?.image || '/placeholder.jpg'} 
                    alt={item.productSnapshot?.name || 'Product'}
                    className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                    onError={(e) => {
                      e.target.src = '/placeholder.jpg';
                    }}
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.productSnapshot?.name || 'Product'}</h4>
                    <p className="text-sm text-gray-600">{item.productSnapshot?.packSize || ''}</p>
                    <p className="text-sm text-gray-600">Qty: {item.quantity || 1}</p>
                  </div>
                  <div className="font-semibold text-green-600">
                    ₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Items</h2>
            <p className="text-gray-500 text-center py-4">No items found in this order</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            to="/orders" 
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold text-center transition-colors"
          >
            View All Orders
          </Link>
          
          <Link 
            to="/" 
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold text-center transition-colors"
          >
            Continue Shopping
          </Link>
          
          <button 
            onClick={() => window.print()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Print Receipt
          </button>
        </div>

        {/* Support Information */}
        <div className="text-center mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Need Help?</h3>
          <p className="text-blue-600 text-sm">
            Contact our support team at <strong>support@kiranastore.com</strong> or call <strong>+91-9876543210</strong>
          </p>
        </div>

      </div>
    </div>
  );
};

export default OrderConfirmation;