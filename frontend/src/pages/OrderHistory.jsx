import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../utils/api';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await ordersAPI.getUserOrders();
        if (response.data.success) {
          setOrders(response.data.orders);
        }
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) return <div className="text-center py-8">Loading orders...</div>;

  if (orders.length === 0)
    return (
      <div className="text-center py-10">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">
          No Orders Yet
        </h2>
        <Link
          to="/shop"
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold"
        >
          Start Shopping
        </Link>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

        <div className="bg-white rounded-xl shadow-sm divide-y">
          {orders.map((order) => (
            <div key={order._id} className="p-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold text-gray-800">Order #{order.orderNumber}</p>
                <p className="text-sm text-gray-600">Placed on {formatDate(order.createdAt)}</p>
                <p className="text-sm text-gray-600">
                  Payment: {order.payment.method.toUpperCase()} ({order.payment.status})
                </p>
                <p className="text-sm text-gray-600">
                  Status: <span className="font-medium text-green-600">{order.tracking?.status || 'Processing'}</span>
                </p>
              </div>

              <div className="mt-4 md:mt-0 text-right">
                <p className="text-lg font-semibold text-green-600">
                  ₹{order.summary.grandTotal.toFixed(2)}
                </p>
                <Link
                  to={`/order/${order._id}`}
                  className="mt-2 inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
