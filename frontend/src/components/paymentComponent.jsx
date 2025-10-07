import React, { useState } from 'react';
import axios from 'axios';

const PaymentComponent = ({ order, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('');

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (paymentMethod) => {
    try {
      setLoading(true);
      setSelectedMethod(paymentMethod);

      // For COD
      if (paymentMethod === 'cod') {
        const response = await axios.post('/api/payments/create-order', {
          orderId: order._id,
          paymentMethod: 'cod'
        });
        
        if (response.data.success) {
          onPaymentSuccess(response.data);
        }
        return;
      }

      // For online payments
      const res = await axios.post('/api/payments/create-order', {
        orderId: order._id,
        paymentMethod: paymentMethod
      });

      if (!res.data.success) {
        throw new Error(res.data.message);
      }

      const razorpayOrder = res.data.order;
      
      // Load Razorpay script
      const isLoaded = await loadRazorpay();
      if (!isLoaded) {
        throw new Error('Razorpay SDK failed to load');
      }

      const options = {
        key: process.env.RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Kirana Store',
        description: `Order #${order.orderNumber}`,
        image: '/logo.png',
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            // Verify payment
            const verifyRes = await axios.post('/api/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verifyRes.data.success) {
              onPaymentSuccess(verifyRes.data);
            } else {
              alert('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            alert('Payment verification failed');
          }
        },
        prefill: {
          name: order.user.name,
          email: order.user.email,
          contact: order.user.phone
        },
        notes: {
          orderId: order._id,
          orderNumber: order.orderNumber
        },
        theme: {
          color: '#0f9d58'
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();

    } catch (error) {
      console.error('Payment error:', error);
      alert(error.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-methods">
      <h3>Select Payment Method</h3>
      
      <div className="method-grid">
        <button 
          onClick={() => handlePayment('upi')}
          disabled={loading}
          className={`method-btn ${selectedMethod === 'upi' ? 'selected' : ''}`}
        >
          <img src="/upi-icon.png" alt="UPI" />
          <span>UPI</span>
        </button>

        <button 
          onClick={() => handlePayment('card')}
          disabled={loading}
          className={`method-btn ${selectedMethod === 'card' ? 'selected' : ''}`}
        >
          <img src="/card-icon.png" alt="Card" />
          <span>Credit/Debit Card</span>
        </button>

        <button 
          onClick={() => handlePayment('netbanking')}
          disabled={loading}
          className={`method-btn ${selectedMethod === 'netbanking' ? 'selected' : ''}`}
        >
          <img src="/netbanking-icon.png" alt="Net Banking" />
          <span>Net Banking</span>
        </button>

        <button 
          onClick={() => handlePayment('wallet')}
          disabled={loading}
          className={`method-btn ${selectedMethod === 'wallet' ? 'selected' : ''}`}
        >
          <img src="/wallet-icon.png" alt="Wallet" />
          <span>Wallet</span>
        </button>

        <button 
          onClick={() => handlePayment('cod')}
          disabled={loading}
          className={`method-btn ${selectedMethod === 'cod' ? 'selected' : ''}`}
        >
          <img src="/cod-icon.png" alt="COD" />
          <span>Cash on Delivery</span>
        </button>
      </div>

      {loading && <div className="loading">Processing payment...</div>}
    </div>
  );
};

export default PaymentComponent;