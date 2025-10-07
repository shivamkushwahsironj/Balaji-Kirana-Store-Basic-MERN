import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersAPI } from '../utils/api';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await ordersAPI.getOrder(orderId);
        if (response.data.success) {
          setOrder(response.data.order);
        }
      } catch (error) {
        console.error('Failed to fetch order:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) return <div className="text-center py-8">Loading order details...</div>;
  if (!order) return <div className="text-center py-8">Order not found</div>;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Tracking</h1>
          <p className="text-gray-600">Order #: {order.orderNumber}</p>
          <p className="text-gray-600">Placed on: {formatDate(order.createdAt)}</p>
          <p className="text-green-600 font-semibold">
            Estimated Delivery: {formatDate(order.tracking.estimatedDelivery)}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold mb-6">Order Progress</h2>
          
          <div className="space-y-6">
            {order.tracking.steps.map((step, index) => (
              <div key={step.step} className="flex items-start space-x-4">
                {/* Step Indicator */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  step.completed ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {step.completed ? '✓' : step.step}
                </div>
                
                {/* Step Content */}
                <div className="flex-1">
                  <div className={`font-semibold ${
                    step.completed ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {step.title}
                  </div>
                  <p className="text-gray-600 text-sm">{step.description}</p>
                  {step.timestamp && (
                    <p className="text-gray-500 text-xs mt-1">
                      {new Date(step.timestamp).toLocaleString('en-IN')}
                    </p>
                  )}
                </div>

                {/* Connecting Line */}
                {index < order.tracking.steps.length - 1 && (
                  <div className={`absolute left-4 top-8 w-0.5 h-12 ${
                    step.completed ? 'bg-green-500' : 'bg-gray-300'
                  }`} style={{ marginLeft: '14px' }}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Order Details</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Items Total:</span>
              <span>₹{order.summary.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping:</span>
              <span>₹{order.summary.shipping.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax:</span>
              <span>₹{order.summary.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold border-t pt-3">
              <span>Total Amount:</span>
              <span className="text-green-600">₹{order.summary.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Info */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">Delivery Information</h2>
          <div className="space-y-2">
            <p><strong>Delivery Partner:</strong> {order.tracking.deliveryPartner.name}</p>
            <p><strong>Tracking ID:</strong> {order.tracking.deliveryPartner.trackingId}</p>
            <p><strong>Contact:</strong> {order.tracking.deliveryPartner.contact}</p>
            <p><strong>Delivery Address:</strong> {order.address.line1}, {order.address.city}</p>
          </div>
        </div>

        {/* Back Button */}
        <div className="text-center mt-6">
          <Link 
            to="/orders" 
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold inline-block"
          >
            Back to My Orders
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;