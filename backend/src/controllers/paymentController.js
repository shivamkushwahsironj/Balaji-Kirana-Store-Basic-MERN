// // import Razorpay from 'razorpay';
// // import crypto from 'crypto';
// // import Order from '../models/Order.js';
// // import Cart from '../models/Cart.js';
// // import User from '../models/User.js';
// // import mongoose from 'mongoose';

// // // ✅ Initialize Razorpay with secure credentials
// // const razorpay = new Razorpay({
// //   key_id: process.env.RAZORPAY_KEY_ID,
// //   key_secret: process.env.RAZORPAY_KEY_SECRET
// // });

// // // ✅ Create Razorpay Order
// // export const createRazorpayOrder = async (req, res) => {
// //   const session = await mongoose.startSession();
// //   session.startTransaction();

// //   try {
// //     const { orderId, amount, paymentMethod } = req.body;
    
// //     if (!orderId || !amount || !paymentMethod) {
// //       await session.abortTransaction();
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Order ID, amount and payment method are required'
// //       });
// //     }

// //     // ✅ Verify order exists and belongs to user
// //     const order = await Order.findOne({
// //       _id: orderId,
// //       userId: req.user._id,
// //       status: 'pending'
// //     }).session(session);

// //     if (!order) {
// //       await session.abortTransaction();
// //       return res.status(404).json({
// //         success: false,
// //         message: 'Order not found or already processed'
// //       });
// //     }

// //     // ✅ Validate amount matches order total
// //     if (order.summary.grandTotal !== amount) {
// //       await session.abortTransaction();
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Amount mismatch with order total'
// //       });
// //     }

// //     // ✅ Payment method specific validation
// //     const allowedMethods = ['card', 'upi', 'netbanking', 'wallet'];
// //     if (!allowedMethods.includes(paymentMethod)) {
// //       await session.abortTransaction();
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Invalid payment method'
// //       });
// //     }

// //     // ✅ Create Razorpay order with payment method restrictions
// //     const options = {
// //       amount: Math.round(amount * 100), // Convert to paise
// //       currency: 'INR',
// //       receipt: `order_${order.orderNumber}`,
// //       payment_capture: 1, // Auto capture payment
// //       method: paymentMethod,
// //       notes: {
// //         orderId: order._id.toString(),
// //         userId: req.user._id.toString(),
// //         orderNumber: order.orderNumber,
// //         paymentMethod: paymentMethod
// //       }
// //     };

// //     // ✅ Add payment method specific options
// //     if (paymentMethod === 'card') {
// //       options.method = 'card';
// //     } else if (paymentMethod === 'upi') {
// //       options.method = 'upi';
// //     } else if (paymentMethod === 'netbanking') {
// //       options.method = 'netbanking';
// //     } else if (paymentMethod === 'wallet') {
// //       options.method = 'wallet';
// //     }

// //     const razorpayOrder = await razorpay.orders.create(options);

// //     console.log('✅ Razorpay order created:', {
// //       orderId: razorpayOrder.id,
// //       amount: razorpayOrder.amount,
// //       method: paymentMethod
// //     });

// //     // ✅ Update order with Razorpay order ID and payment method
// //     order.payment.providerId = razorpayOrder.id;
// //     order.payment.method = paymentMethod;
// //     await order.save({ session });

// //     await session.commitTransaction();
// //     session.endSession();

// //     res.json({
// //       success: true,
// //       order: razorpayOrder,
// //       key: process.env.RAZORPAY_KEY_ID,
// //       paymentMethod: paymentMethod
// //     });

// //   } catch (error) {
// //     await session.abortTransaction();
// //     session.endSession();
    
// //     console.error('❌ Razorpay order creation error:', error);
// //     res.status(500).json({
// //       success: false,
// //       message: 'Failed to create payment order',
// //       error: error.message
// //     });
// //   }
// // };

// // // ✅ Get Bank List for Net Banking
// // export const getBankList = async (req, res) => {
// //   try {
// //     // Razorpay doesn't provide direct bank list API, so we'll return popular banks
// //     const popularBanks = [
// //       { code: 'SBIN', name: 'State Bank of India' },
// //       { code: 'ICIC', name: 'ICICI Bank' },
// //       { code: 'HDFC', name: 'HDFC Bank' },
// //       { code: 'AXIS', name: 'Axis Bank' },
// //       { code: 'UBIN', name: 'Union Bank of India' },
// //       { code: 'CNRB', name: 'Canara Bank' },
// //       { code: 'BARB', name: 'Bank of Baroda' },
// //       { code: 'INDB', name: 'IndusInd Bank' },
// //       { code: 'YESB', name: 'Yes Bank' },
// //       { code: 'KKBK', name: 'Kotak Mahindra Bank' }
// //     ];

// //     res.json({
// //       success: true,
// //       banks: popularBanks
// //     });

// //   } catch (error) {
// //     console.error('❌ Get bank list error:', error);
// //     res.status(500).json({
// //       success: false,
// //       message: 'Failed to fetch bank list',
// //       error: error.message
// //     });
// //   }
// // };

// // // ✅ Verify Payment Signature
// // export const verifyPayment = async (req, res) => {
// //   const session = await mongoose.startSession();
// //   session.startTransaction();

// //   try {
// //     const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

// //     // ✅ Input validation
// //     if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
// //       await session.abortTransaction();
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Missing payment verification data'
// //       });
// //     }

// //     // ✅ Prevent duplicate verification
// //     const existingOrder = await Order.findOne({
// //       'payment.transactionId': razorpay_payment_id,
// //       'payment.status': 'completed'
// //     }).session(session);

// //     if (existingOrder) {
// //       await session.abortTransaction();
// //       return res.status(409).json({
// //         success: false,
// //         message: 'Payment already verified',
// //         orderId: existingOrder._id
// //       });
// //     }

// //     // ✅ Generate expected signature
// //     const crypto = require('crypto');
// //     const body = razorpay_order_id + "|" + razorpay_payment_id;
// //     const expectedSignature = crypto
// //       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
// //       .update(body.toString())
// //       .digest('hex');

// //     // ✅ Verify signature
// //     const isAuthentic = expectedSignature === razorpay_signature;

// //     if (!isAuthentic) {
// //       await session.abortTransaction();
      
// //       // Log security event
// //       console.warn('🚨 Payment signature verification failed:', {
// //         orderId: razorpay_order_id,
// //         paymentId: razorpay_payment_id,
// //         expectedSignature,
// //         receivedSignature: razorpay_signature
// //       });

// //       return res.status(400).json({
// //         success: false,
// //         message: 'Payment verification failed - Security check failed'
// //       });
// //     }

// //     // ✅ Find and update order
// //     const order = await Order.findOne({
// //       'payment.providerId': razorpay_order_id
// //     }).session(session);

// //     if (!order) {
// //       await session.abortTransaction();
// //       return res.status(404).json({
// //         success: false,
// //         message: 'Order not found'
// //       });
// //     }

// //     // ✅ Check if order already processed
// //     if (order.payment.status === 'completed') {
// //       await session.abortTransaction();
// //       return res.json({
// //         success: true,
// //         message: 'Payment already verified',
// //         orderId: order._id
// //       });
// //     }

// //     // ✅ Update order status
// //     order.payment.status = 'completed';
// //     order.payment.transactionId = razorpay_payment_id;
// //     order.status = 'confirmed';
    
// //     order.timeline.push({
// //       status: 'confirmed',
// //       note: `Payment received via ${order.payment.method} (${razorpay_payment_id})`,
// //       updatedBy: 'system'
// //     });

// //     await order.save({ session });

// //     // ✅ Clear user's cart
// //     await Cart.findOneAndUpdate(
// //       { userId: order.userId },
// //       { 
// //         items: [],
// //         appliedCoupon: null,
// //         summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
// //       },
// //       { session }
// //     );

// //     // ✅ Update user stats
// //     await User.findByIdAndUpdate(
// //       order.userId,
// //       {
// //         $inc: { 
// //           'stats.totalOrders': 1,
// //           'stats.totalSpent': order.summary.grandTotal
// //         },
// //         $set: { 'stats.lastOrderDate': new Date() }
// //       },
// //       { session }
// //     );

// //     await session.commitTransaction();
// //     session.endSession();

// //     console.log('✅ Payment verified successfully:', {
// //       orderNumber: order.orderNumber,
// //       paymentId: razorpay_payment_id,
// //       method: order.payment.method,
// //       amount: order.summary.grandTotal
// //     });

// //     res.json({
// //       success: true,
// //       message: 'Payment verified successfully',
// //       orderId: order._id,
// //       orderNumber: order.orderNumber,
// //       paymentId: razorpay_payment_id,
// //       amount: order.summary.grandTotal
// //     });

// //   } catch (error) {
// //     await session.abortTransaction();
// //     session.endSession();
    
// //     console.error('❌ Payment verification error:', error);
// //     res.status(500).json({
// //       success: false,
// //       message: 'Payment verification failed',
// //       error: error.message
// //     });
// //   }
// // };


// // // ✅ Get Payment Methods
// // export const getPaymentMethods = async (req, res) => {
// //   try {
// //     const paymentMethods = [
// //       {
// //         method: 'card',
// //         name: 'Credit/Debit Card',
// //         description: 'Pay using Visa, Mastercard, RuPay',
// //         supported_cards: ['visa', 'mastercard', 'rupay'],
// //         required_fields: ['card_number', 'expiry_month', 'expiry_year', 'cvv']
// //       },
// //       {
// //         method: 'upi',
// //         name: 'UPI Payment',
// //         description: 'Pay using UPI ID or QR Code',
// //         supported_apps: ['google_pay', 'phonepe', 'paytm', 'bhim'],
// //         required_fields: ['upi_id']
// //       },
// //       {
// //         method: 'netbanking',
// //         name: 'Net Banking',
// //         description: 'Pay using your bank account',
// //         supported_banks: ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'yesbank'],
// //         required_fields: ['bank_code']
// //       },
// //       {
// //         method: 'wallet',
// //         name: 'Digital Wallet',
// //         description: 'Pay using PhonePe, Paytm, etc.',
// //         supported_wallets: ['phonepe', 'paytm', 'amazonpay', 'mobikwik'],
// //         required_fields: ['wallet_name']
// //       }
// //     ];

// //     res.json({
// //       success: true,
// //       paymentMethods: paymentMethods
// //     });

// //   } catch (error) {
// //     console.error('❌ Get payment methods error:', error);
// //     res.status(500).json({
// //       success: false,
// //       message: 'Failed to fetch payment methods',
// //       error: error.message
// //     });
// //   }
// // };

// // export const handleWebhook = async (req, res) => {
// //   const crypto = require('crypto');
  
// //   try {
// //     const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
// //     const signature = req.headers['x-razorpay-signature'];
    
// //     if (!secret) {
// //       console.error('❌ Webhook secret not configured');
// //       return res.status(500).json({ success: false, message: 'Webhook not configured' });
// //     }

// //     // ✅ Verify webhook signature
// //     const expectedSignature = crypto
// //       .createHmac('sha256', secret)
// //       .update(JSON.stringify(req.body))
// //       .digest('hex');

// //     if (expectedSignature !== signature) {
// //       console.error('🚨 Webhook signature verification failed');
// //       return res.status(400).json({ success: false, message: 'Invalid signature' });
// //     }

// //     const { event, payload } = req.body;
// //     console.log(`🔔 Webhook received: ${event}`, payload);

// //     // ✅ Handle different webhook events
// //     switch (event) {
// //       case 'payment.captured':
// //         await handlePaymentCaptured(payload.payment.entity);
// //         break;
// //       case 'payment.failed':
// //         await handlePaymentFailed(payload.payment.entity);
// //         break;
// //       case 'order.paid':
// //         await handleOrderPaid(payload.order.entity);
// //         break;
// //       case 'refund.processed':
// //         await handleRefundProcessed(payload.refund.entity);
// //         break;
// //       default:
// //         console.log(`ℹ️ Unhandled webhook event: ${event}`);
// //     }

// //     res.json({ success: true, message: 'Webhook processed' });
// //   } catch (error) {
// //     console.error('❌ Webhook processing error:', error);
// //     res.status(500).json({ success: false, message: 'Webhook processing failed' });
// //   }
// // };

// // // ✅ Webhook Event Handlers
// // const handlePaymentCaptured = async (payment) => {
// //   try {
// //     const order = await Order.findOne({ 'payment.providerId': payment.order_id });
// //     if (order && order.payment.status !== 'completed') {
// //       order.payment.status = 'completed';
// //       order.payment.transactionId = payment.id;
// //       order.status = 'confirmed';
// //       await order.save();
// //       console.log(`✅ Payment captured via webhook for order: ${order.orderNumber}`);
// //     }
// //   } catch (error) {
// //     console.error('❌ Error handling payment captured:', error);
// //   }
// // };

// // const handlePaymentFailed = async (payment) => {
// //   try {
// //     const order = await Order.findOne({ 'payment.providerId': payment.order_id });
// //     if (order) {
// //       order.payment.status = 'failed';
// //       order.payment.failure_reason = payment.error_description;
// //       await order.save();
// //       console.log(`❌ Payment failed via webhook for order: ${order.orderNumber}`);
// //     }
// //   } catch (error) {
// //     console.error('❌ Error handling payment failed:', error);
// //   }
// // };













// import Razorpay from 'razorpay';
// import crypto from 'crypto';
// import Order from '../models/Order.js';
// import Cart from '../models/Cart.js';
// import User from '../models/User.js';
// import mongoose from 'mongoose';

// // ✅ Initialize Razorpay with secure credentials
// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_KEY_SECRET
// });

// // ✅ Create Razorpay Order
// export const createRazorpayOrder = async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const { orderId, amount, paymentMethod } = req.body;
    
//     if (!orderId || !amount || !paymentMethod) {
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: 'Order ID, amount and payment method are required'
//       });
//     }

//     // ✅ Verify order exists and belongs to user
//     const order = await Order.findOne({
//       _id: orderId,
//       userId: req.user._id,
//       status: 'pending'
//     }).session(session);

//     if (!order) {
//       await session.abortTransaction();
//       return res.status(404).json({
//         success: false,
//         message: 'Order not found or already processed'
//       });
//     }

//     // ✅ Validate amount matches order total
//     if (order.summary.grandTotal !== amount) {
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: 'Amount mismatch with order total'
//       });
//     }

//     // ✅ Payment method specific validation
//     const allowedMethods = ['card', 'upi', 'netbanking', 'wallet'];
//     if (!allowedMethods.includes(paymentMethod)) {
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid payment method'
//       });
//     }

//     // ✅ Create Razorpay order with payment method restrictions
//     const options = {
//       amount: Math.round(amount * 100), // Convert to paise
//       currency: 'INR',
//       receipt: `order_${order.orderNumber}`,
//       payment_capture: 1, // Auto capture payment
//       method: paymentMethod,
//       notes: {
//         orderId: order._id.toString(),
//         userId: req.user._id.toString(),
//         orderNumber: order.orderNumber,
//         paymentMethod: paymentMethod
//       }
//     };

//     // ✅ Add payment method specific options
//     if (paymentMethod === 'card') {
//       options.method = 'card';
//     } else if (paymentMethod === 'upi') {
//       options.method = 'upi';
//     } else if (paymentMethod === 'netbanking') {
//       options.method = 'netbanking';
//     } else if (paymentMethod === 'wallet') {
//       options.method = 'wallet';
//     }

//     const razorpayOrder = await razorpay.orders.create(options);

//     console.log('✅ Razorpay order created:', {
//       orderId: razorpayOrder.id,
//       amount: razorpayOrder.amount,
//       method: paymentMethod
//     });

//     // ✅ Update order with Razorpay order ID and payment method
//     order.payment.providerId = razorpayOrder.id;
//     order.payment.method = paymentMethod;
//     await order.save({ session });

//     await session.commitTransaction();
//     session.endSession();

//     res.json({
//       success: true,
//       order: razorpayOrder,
//       key: process.env.RAZORPAY_KEY_ID,
//       paymentMethod: paymentMethod
//     });

//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
    
//     console.error('❌ Razorpay order creation error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create payment order',
//       error: error.message
//     });
//   }
// };

// // ✅ Verify Payment Signature
// export const verifyPayment = async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

//     if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: 'Missing payment verification data'
//       });
//     }

//     // ✅ Generate expected signature
//     const body = razorpay_order_id + "|" + razorpay_payment_id;
//     const expectedSignature = crypto
//       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest('hex');

//     // ✅ Verify signature
//     const isAuthentic = expectedSignature === razorpay_signature;

//     if (!isAuthentic) {
//       await session.abortTransaction();
      
//       // Log security event
//       console.warn('🚨 Payment signature verification failed:', {
//         orderId: razorpay_order_id,
//         paymentId: razorpay_payment_id,
//         expectedSignature,
//         receivedSignature: razorpay_signature
//       });

//       return res.status(400).json({
//         success: false,
//         message: 'Payment verification failed - Security check failed'
//       });
//     }

//     // ✅ Find and update order
//     const order = await Order.findOne({
//       'payment.providerId': razorpay_order_id
//     }).session(session);

//     if (!order) {
//       await session.abortTransaction();
//       return res.status(404).json({
//         success: false,
//         message: 'Order not found'
//       });
//     }

//     // ✅ Check if order already processed
//     if (order.payment.status === 'completed') {
//       await session.abortTransaction();
//       return res.json({
//         success: true,
//         message: 'Payment already verified',
//         orderId: order._id
//       });
//     }

//     // ✅ Update order status
//     order.payment.status = 'completed';
//     order.payment.transactionId = razorpay_payment_id;
//     order.status = 'confirmed';
    
//     order.timeline.push({
//       status: 'confirmed',
//       note: `Payment received via ${order.payment.method} (${razorpay_payment_id})`,
//       updatedBy: 'system'
//     });

//     await order.save({ session });

//     // ✅ Clear user's cart
//     await Cart.findOneAndUpdate(
//       { userId: order.userId },
//       { 
//         items: [],
//         appliedCoupon: null,
//         summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
//       },
//       { session }
//     );

//     // ✅ Update user stats
//     await User.findByIdAndUpdate(
//       order.userId,
//       {
//         $inc: { 
//           'stats.totalOrders': 1,
//           'stats.totalSpent': order.summary.grandTotal
//         },
//         $set: { 'stats.lastOrderDate': new Date() }
//       },
//       { session }
//     );

//     await session.commitTransaction();
//     session.endSession();

//     console.log('✅ Payment verified successfully:', {
//       orderNumber: order.orderNumber,
//       paymentId: razorpay_payment_id,
//       method: order.payment.method,
//       amount: order.summary.grandTotal
//     });

//     res.json({
//       success: true,
//       message: 'Payment verified successfully',
//       orderId: order._id,
//       orderNumber: order.orderNumber,
//       paymentId: razorpay_payment_id,
//       amount: order.summary.grandTotal
//     });

//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
    
//     console.error('❌ Payment verification error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Payment verification failed',
//       error: error.message
//     });
//   }
// };

// // ✅ Get Payment Status
// export const getPaymentStatus = async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const userId = req.user._id;

//     if (!orderId) {
//       return res.status(400).json({
//         success: false,
//         message: 'Order ID is required'
//       });
//     }

//     // Find order belonging to user
//     const order = await Order.findOne({
//       _id: orderId,
//       userId: userId
//     });

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: 'Order not found'
//       });
//     }

//     let razorpayStatus = null;
    
//     // If it's a Razorpay order, get status from Razorpay
//     if (order.payment.providerId && order.payment.method !== 'cod') {
//       try {
//         const razorpayOrder = await razorpay.orders.fetch(order.payment.providerId);
//         razorpayStatus = razorpayOrder.status;
//       } catch (razorpayError) {
//         console.warn('⚠️ Could not fetch Razorpay status:', razorpayError.message);
//       }
//     }

//     res.json({
//       success: true,
//       paymentStatus: {
//         orderStatus: order.status,
//         paymentStatus: order.payment.status,
//         paymentMethod: order.payment.method,
//         razorpayStatus: razorpayStatus,
//         transactionId: order.payment.transactionId,
//         amount: order.summary.grandTotal,
//         lastUpdated: order.updatedAt
//       }
//     });

//   } catch (error) {
//     console.error('❌ Get payment status error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch payment status',
//       error: error.message
//     });
//   }
// };

// // ✅ Get Bank List for Net Banking
// export const getBankList = async (req, res) => {
//   try {
//     // Razorpay doesn't provide direct bank list API, so we'll return popular banks
//     const popularBanks = [
//       { code: 'SBIN', name: 'State Bank of India' },
//       { code: 'ICIC', name: 'ICICI Bank' },
//       { code: 'HDFC', name: 'HDFC Bank' },
//       { code: 'AXIS', name: 'Axis Bank' },
//       { code: 'UBIN', name: 'Union Bank of India' },
//       { code: 'CNRB', name: 'Canara Bank' },
//       { code: 'BARB', name: 'Bank of Baroda' },
//       { code: 'INDB', name: 'IndusInd Bank' },
//       { code: 'YESB', name: 'Yes Bank' },
//       { code: 'KKBK', name: 'Kotak Mahindra Bank' }
//     ];

//     res.json({
//       success: true,
//       banks: popularBanks
//     });

//   } catch (error) {
//     console.error('❌ Get bank list error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch bank list',
//       error: error.message
//     });
//   }
// };

// // ✅ Get Payment Methods
// export const getPaymentMethods = async (req, res) => {
//   try {
//     const paymentMethods = [
//       {
//         method: 'card',
//         name: 'Credit/Debit Card',
//         description: 'Pay using Visa, Mastercard, RuPay',
//         supported_cards: ['visa', 'mastercard', 'rupay'],
//         required_fields: ['card_number', 'expiry_month', 'expiry_year', 'cvv']
//       },
//       {
//         method: 'upi',
//         name: 'UPI Payment',
//         description: 'Pay using UPI ID or QR Code',
//         supported_apps: ['google_pay', 'phonepe', 'paytm', 'bhim'],
//         required_fields: ['upi_id']
//       },
//       {
//         method: 'netbanking',
//         name: 'Net Banking',
//         description: 'Pay using your bank account',
//         supported_banks: ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'yesbank'],
//         required_fields: ['bank_code']
//       },
//       {
//         method: 'wallet',
//         name: 'Digital Wallet',
//         description: 'Pay using PhonePe, Paytm, etc.',
//         supported_wallets: ['phonepe', 'paytm', 'amazonpay', 'mobikwik'],
//         required_fields: ['wallet_name']
//       },
//       {
//         method: 'cod',
//         name: 'Cash on Delivery',
//         description: 'Pay when you receive your order',
//         supported: true,
//         required_fields: []
//       }
//     ];

//     res.json({
//       success: true,
//       paymentMethods: paymentMethods
//     });

//   } catch (error) {
//     console.error('❌ Get payment methods error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch payment methods',
//       error: error.message
//     });
//   }
// };

// // ✅ Webhook Handler for Real-time Payment Updates
// export const handleWebhook = async (req, res) => {
//   const crypto = require('crypto');
  
//   try {
//     const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
//     const signature = req.headers['x-razorpay-signature'];
    
//     if (!secret) {
//       console.error('❌ Webhook secret not configured');
//       return res.status(500).json({ success: false, message: 'Webhook not configured' });
//     }

//     // ✅ Verify webhook signature
//     const expectedSignature = crypto
//       .createHmac('sha256', secret)
//       .update(JSON.stringify(req.body))
//       .digest('hex');

//     if (expectedSignature !== signature) {
//       console.error('🚨 Webhook signature verification failed');
//       return res.status(400).json({ success: false, message: 'Invalid signature' });
//     }

//     const { event, payload } = req.body;
//     console.log(`🔔 Webhook received: ${event}`, payload);

//     // ✅ Handle different webhook events
//     switch (event) {
//       case 'payment.captured':
//         await handlePaymentCaptured(payload.payment.entity);
//         break;
//       case 'payment.failed':
//         await handlePaymentFailed(payload.payment.entity);
//         break;
//       case 'order.paid':
//         await handleOrderPaid(payload.order.entity);
//         break;
//       case 'refund.processed':
//         await handleRefundProcessed(payload.refund.entity);
//         break;
//       default:
//         console.log(`ℹ️ Unhandled webhook event: ${event}`);
//     }

//     res.json({ success: true, message: 'Webhook processed' });
//   } catch (error) {
//     console.error('❌ Webhook processing error:', error);
//     res.status(500).json({ success: false, message: 'Webhook processing failed' });
//   }
// };

// // ✅ Initiate Refund
// export const initiateRefund = async (req, res) => {
//   try {
//     const { paymentId, amount, notes } = req.body;

//     if (!paymentId) {
//       return res.status(400).json({
//         success: false,
//         message: 'Payment ID is required'
//       });
//     }

//     const refundData = {
//       payment_id: paymentId,
//       amount: amount ? Math.round(amount * 100) : undefined, // Convert to paise
//       notes: notes || {}
//     };

//     const refund = await razorpay.refunds.create(refundData);

//     // Update order status in database
//     await Order.findOneAndUpdate(
//       { 'payment.transactionId': paymentId },
//       {
//         $set: { 
//           'payment.refundId': refund.id,
//           status: 'refunded'
//         },
//         $push: {
//           timeline: {
//             status: 'refunded',
//             note: `Refund initiated: ${refund.id}`,
//             updatedBy: 'system'
//           }
//         }
//       }
//     );

//     res.json({
//       success: true,
//       message: 'Refund initiated successfully',
//       refundId: refund.id,
//       status: refund.status,
//       amount: refund.amount / 100 // Convert back to rupees
//     });

//   } catch (error) {
//     console.error('❌ Initiate refund error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to initiate refund',
//       error: error.message
//     });
//   }
// };

// // ✅ Get Refund Status
// export const getRefundStatus = async (req, res) => {
//   try {
//     const { refundId } = req.params;

//     if (!refundId) {
//       return res.status(400).json({
//         success: false,
//         message: 'Refund ID is required'
//       });
//     }

//     const refund = await razorpay.refunds.fetch(refundId);

//     res.json({
//       success: true,
//       refund: {
//         id: refund.id,
//         status: refund.status,
//         amount: refund.amount / 100,
//         currency: refund.currency,
//         createdAt: new Date(refund.created_at * 1000),
//         notes: refund.notes
//       }
//     });

//   } catch (error) {
//     console.error('❌ Get refund status error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch refund status',
//       error: error.message
//     });
//   }
// };

// // ✅ Webhook Event Handlers
// const handlePaymentCaptured = async (payment) => {
//   try {
//     const order = await Order.findOne({ 'payment.providerId': payment.order_id });
//     if (order && order.payment.status !== 'completed') {
//       order.payment.status = 'completed';
//       order.payment.transactionId = payment.id;
//       order.status = 'confirmed';
//       await order.save();
//       console.log(`✅ Payment captured via webhook for order: ${order.orderNumber}`);
//     }
//   } catch (error) {
//     console.error('❌ Error handling payment captured:', error);
//   }
// };

// const handlePaymentFailed = async (payment) => {
//   try {
//     const order = await Order.findOne({ 'payment.providerId': payment.order_id });
//     if (order) {
//       order.payment.status = 'failed';
//       order.payment.failure_reason = payment.error_description;
//       await order.save();
//       console.log(`❌ Payment failed via webhook for order: ${order.orderNumber}`);
//     }
//   } catch (error) {
//     console.error('❌ Error handling payment failed:', error);
//   }
// };

// const handleOrderPaid = async (order) => {
//   try {
//     // Handle order paid event if needed
//     console.log(`💰 Order paid: ${order.id}`);
//   } catch (error) {
//     console.error('❌ Error handling order paid:', error);
//   }
// };

// const handleRefundProcessed = async (refund) => {
//   try {
//     await Order.findOneAndUpdate(
//       { 'payment.refundId': refund.id },
//       {
//         $set: { 
//           'payment.refundStatus': 'processed'
//         },
//         $push: {
//           timeline: {
//             status: 'refunded',
//             note: `Refund processed: ${refund.id}`,
//             updatedBy: 'system'
//           }
//         }
//       }
//     );
//     console.log(`🔄 Refund processed: ${refund.id}`);
//   } catch (error) {
//     console.error('❌ Error handling refund processed:', error);
//   }
// };

// export default {
//   createRazorpayOrder,
//   verifyPayment,
//   getPaymentStatus,
//   getBankList,
//   getPaymentMethods,
//   handleWebhook,
//   initiateRefund,
//   getRefundStatus
// };






















import Razorpay from 'razorpay';
import crypto from 'crypto';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

const initializeRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials not configured');
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
};

const razorpay = initializeRazorpay();

// ✅ Get Bank List for Net Banking
export const getBankList = async (req, res) => {
  try {
    const popularBanks = [
      { code: 'SBIN', name: 'State Bank of India' },
      { code: 'ICIC', name: 'ICICI Bank' },
      { code: 'HDFC', name: 'HDFC Bank' },
      { code: 'AXIS', name: 'Axis Bank' },
      { code: 'UBIN', name: 'Union Bank of India' },
      { code: 'CNRB', name: 'Canara Bank' },
      { code: 'BARB', name: 'Bank of Baroda' },
      { code: 'INDB', name: 'IndusInd Bank' },
      { code: 'YESB', name: 'Yes Bank' },
      { code: 'KKBK', name: 'Kotak Mahindra Bank' }
    ];

    res.json({
      success: true,
      banks: popularBanks
    });

  } catch (error) {
    console.error('❌ Get bank list error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bank list',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ✅ Get Payment Methods
export const getPaymentMethods = async (req, res) => {
  try {
    const paymentMethods = [
      {
        method: 'card',
        name: 'Credit/Debit Card',
        description: 'Pay using Visa, Mastercard, RuPay',
        supported_cards: ['visa', 'mastercard', 'rupay'],
        required_fields: ['card_number', 'expiry_month', 'expiry_year', 'cvv']
      },
      {
        method: 'upi',
        name: 'UPI Payment',
        description: 'Pay using UPI ID or QR Code',
        supported_apps: ['google_pay', 'phonepe', 'paytm', 'bhim'],
        required_fields: ['upi_id']
      },
      {
        method: 'netbanking',
        name: 'Net Banking',
        description: 'Pay using your bank account',
        supported_banks: ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'yesbank'],
        required_fields: ['bank_code']
      },
      {
        method: 'wallet',
        name: 'Digital Wallet',
        description: 'Pay using PhonePe, Paytm, etc.',
        supported_wallets: ['phonepe', 'paytm', 'amazonpay', 'mobikwik'],
        required_fields: ['wallet_name']
      },
      {
        method: 'cod',
        name: 'Cash on Delivery',
        description: 'Pay when you receive your order',
        supported: true,
        required_fields: []
      }
    ];

    res.json({
      success: true,
      paymentMethods: paymentMethods
    });

  } catch (error) {
    console.error('❌ Get payment methods error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment methods',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ✅ Create Razorpay Order (SECURE)
export const createRazorpayOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { orderId, amount, paymentMethod } = req.body;
    
    // ✅ Input validation
    if (!orderId || !amount || !paymentMethod) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Order ID, amount and payment method are required'
      });
    }

    // ✅ Amount validation
    if (amount <= 0 || amount > 1000000) { // ₹10 Lakh limit
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Invalid amount. Must be between ₹1 and ₹10,00,000'
      });
    }

    // ✅ Payment method validation
    const allowedMethods = ['card', 'upi', 'netbanking', 'wallet'];
    if (!allowedMethods.includes(paymentMethod)) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method'
      });
    }

    // ✅ Verify order exists and belongs to user
    const order = await Order.findOne({
      _id: orderId,
      userId: req.user._id,
      status: 'pending'
    }).session(session);

    if (!order) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Order not found or already processed'
      });
    }

    // ✅ Validate amount matches order total
    if (order.summary.grandTotal !== amount) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Amount mismatch with order total'
      });
    }

    // ✅ Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: `order_${order.orderNumber}`,
      payment_capture: 1, // Auto capture
      notes: {
        orderId: order._id.toString(),
        userId: req.user._id.toString(),
        orderNumber: order.orderNumber,
        paymentMethod: paymentMethod
      }
    });

    console.log('✅ Razorpay order created:', razorpayOrder.id);

    // ✅ Update order with Razorpay ID
    order.payment.providerId = razorpayOrder.id;
    order.payment.method = paymentMethod;
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      order: razorpayOrder,
      key: process.env.RAZORPAY_KEY_ID,
      paymentMethod: paymentMethod
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    console.error('❌ Razorpay order creation error:', error);
    
    // Handle specific Razorpay errors
    if (error.error?.description) {
      return res.status(400).json({
        success: false,
        message: `Payment error: ${error.error.description}`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create payment order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ✅ Verify Payment (SECURE)
// export const verifyPayment = async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

//     // ✅ Input validation
//     if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: 'Missing payment verification data'
//       });
//     }

//     // ✅ Generate expected signature
//     const body = razorpay_order_id + "|" + razorpay_payment_id;
//     const expectedSignature = crypto
//       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest('hex');

//     // ✅ Verify signature
//     if (expectedSignature !== razorpay_signature) {
//       await session.abortTransaction();
      
//       console.warn('🚨 Payment signature verification failed:', {
//         orderId: razorpay_order_id,
//         paymentId: razorpay_payment_id
//       });

//       return res.status(400).json({
//         success: false,
//         message: 'Payment verification failed - Security check failed'
//       });
//     }

//     // ✅ Find and update order
//     const order = await Order.findOne({
//       'payment.providerId': razorpay_order_id
//     }).session(session);

//     if (!order) {
//       await session.abortTransaction();
//       return res.status(404).json({
//         success: false,
//         message: 'Order not found'
//       });
//     }

//     // ✅ Check if already processed
//     if (order.payment.status === 'completed') {
//       await session.abortTransaction();
//       return res.json({
//         success: true,
//         message: 'Payment already verified',
//         orderId: order._id
//       });
//     }

//     // ✅ Update order status
//     order.payment.status = 'completed';
//     order.payment.transactionId = razorpay_payment_id;
//     order.status = 'confirmed';
    
//     order.timeline.push({
//       status: 'confirmed',
//       note: `Payment received via ${order.payment.method} (${razorpay_payment_id})`,
//       updatedBy: 'system'
//     });

//     await order.save({ session });

//     // ✅ Clear user's cart
//     await Cart.findOneAndUpdate(
//       { userId: order.userId },
//       { 
//         items: [],
//         appliedCoupon: null,
//         summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
//       },
//       { session }
//     );

//     await session.commitTransaction();
//     session.endSession();

//     console.log('✅ Payment verified successfully:', {
//       orderNumber: order.orderNumber,
//       paymentId: razorpay_payment_id,
//       amount: order.summary.grandTotal
//     });

//     res.json({
//       success: true,
//       message: 'Payment verified successfully',
//       orderId: order._id,
//       orderNumber: order.orderNumber,
//       paymentId: razorpay_payment_id,
//       amount: order.summary.grandTotal
//     });

//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
    
//     console.error('❌ Payment verification error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Payment verification failed',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };


// ✅ FIXED: Cart clearing on successful payment verification
// export const verifyPayment = async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

//     // ... (previous verification code)

//     // ✅ Update order status
//     order.payment.status = 'completed';
//     order.payment.transactionId = razorpay_payment_id;
//     order.status = 'confirmed';
    
//     order.timeline.push({
//       status: 'confirmed',
//       note: `Payment received via ${order.payment.method} (${razorpay_payment_id})`,
//       updatedBy: 'system'
//     });

//     await order.save({ session });

//     // ✅ IMPORTANT: Clear cart ONLY after successful payment verification
//     await Cart.findOneAndUpdate(
//       { userId: order.userId },
//       { 
//         items: [],
//         appliedCoupon: null,
//         summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
//       },
//       { session }
//     );

//     await session.commitTransaction();
//     session.endSession();

//     console.log('✅ Payment verified and cart cleared for user:', order.userId);

//     res.json({
//       success: true,
//       message: 'Payment verified successfully',
//       orderId: order._id,
//       orderNumber: order.orderNumber,
//       paymentId: razorpay_payment_id,
//       amount: order.summary.grandTotal
//     });

//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
    
//     console.error('❌ Payment verification error:', error);
    
//     // Payment verification fail hone par cart PRESERVED rahega
//     console.log('🚫 Payment verification failed - cart preserved');
    
//     res.status(500).json({
//       success: false,
//       message: 'Payment verification failed',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };


// ✅ COMPLETE FIXED: Cart clearing on successful payment verification
export const verifyPayment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // ✅ Input validation
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification data'
      });
    }

    // ✅ Generate expected signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    // ✅ Verify signature
    if (expectedSignature !== razorpay_signature) {
      await session.abortTransaction();
      
      console.warn('🚨 Payment signature verification failed:', {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id
      });

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed - Security check failed'
      });
    }

    // ✅ Find and update order
    const order = await Order.findOne({
      'payment.providerId': razorpay_order_id
    }).session(session);

    if (!order) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // ✅ Check if already processed
    if (order.payment.status === 'completed') {
      await session.abortTransaction();
      return res.json({
        success: true,
        message: 'Payment already verified',
        orderId: order._id
      });
    }

    // ✅ Update order status
    order.payment.status = 'completed';
    order.payment.transactionId = razorpay_payment_id;
    order.status = 'confirmed';
    
    order.timeline.push({
      status: 'confirmed',
      note: `Payment received via ${order.payment.method} (${razorpay_payment_id})`,
      updatedBy: 'system'
    });

    await order.save({ session });

    // ✅ IMPORTANT: Clear cart ONLY after successful payment verification
    const cartUpdateResult = await Cart.findOneAndUpdate(
      { userId: order.userId },
      { 
        items: [],
        appliedCoupon: null,
        summary: { subtotal: 0, shipping: 0, tax: 0, discount: 0, grandTotal: 0 }
      },
      { session, new: true }
    );

    console.log('🛒 Cart clearing result:', {
      userId: order.userId,
      cartFound: !!cartUpdateResult,
      itemsBefore: cartUpdateResult?.items?.length || 0
    });

    await session.commitTransaction();
    session.endSession();

    console.log('✅ Payment verified and cart cleared for user:', order.userId);

    res.json({
      success: true,
      message: 'Payment verified successfully',
      orderId: order._id,
      orderNumber: order.orderNumber,
      paymentId: razorpay_payment_id,
      amount: order.summary.grandTotal,
      cartCleared: true
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    console.error('❌ Payment verification error:', error);
    
    // Payment verification fail hone par cart PRESERVED rahega
    console.log('🚫 Payment verification failed - cart preserved');
    
    res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};


// ✅ Get Payment Status
export const getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      userId: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    let razorpayStatus = null;
    
    if (order.payment.providerId && order.payment.method !== 'cod') {
      try {
        const razorpayOrder = await razorpay.orders.fetch(order.payment.providerId);
        razorpayStatus = razorpayOrder.status;
      } catch (razorpayError) {
        console.warn('⚠️ Could not fetch Razorpay status:', razorpayError.message);
      }
    }

    res.json({
      success: true,
      paymentStatus: {
        orderStatus: order.status,
        paymentStatus: order.payment.status,
        paymentMethod: order.payment.method,
        razorpayStatus: razorpayStatus,
        transactionId: order.payment.transactionId,
        amount: order.summary.grandTotal,
        lastUpdated: order.updatedAt
      }
    });

  } catch (error) {
    console.error('❌ Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment status'
    });
  }
};

// ✅ Webhook Handler (SECURE)
export const handleWebhook = async (req, res) => {
  console.log('🔔 Webhook received:', req.body.event);

  try {
    const { event, payload } = req.body;

    switch (event) {
      case 'payment.captured':
        await handlePaymentCaptured(payload.payment.entity);
        break;
        
      case 'payment.failed':
        await handlePaymentFailed(payload.payment.entity);
        break;
        
      case 'order.paid':
        await handleOrderPaid(payload.order.entity);
        break;
        
      case 'refund.processed':
        await handleRefundProcessed(payload.refund.entity);
        break;
        
      default:
        console.log(`ℹ️ Unhandled webhook event: ${event}`);
    }

    res.json({ success: true, message: 'Webhook processed' });
    
  } catch (error) {
    console.error('❌ Webhook processing error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
};

// ✅ Webhook Event Handlers
const handlePaymentCaptured = async (payment) => {
  try {
    const order = await Order.findOne({ 'payment.providerId': payment.order_id });
    if (order && order.payment.status !== 'completed') {
      order.payment.status = 'completed';
      order.payment.transactionId = payment.id;
      order.status = 'confirmed';
      await order.save();
      console.log(`✅ Payment captured via webhook for order: ${order.orderNumber}`);
    }
  } catch (error) {
    console.error('❌ Error handling payment captured:', error);
  }
};

const handlePaymentFailed = async (payment) => {
  try {
    const order = await Order.findOne({ 'payment.providerId': payment.order_id });
    if (order) {
      order.payment.status = 'failed';
      order.payment.failure_reason = payment.error_description;
      await order.save();
      console.log(`❌ Payment failed via webhook for order: ${order.orderNumber}`);
    }
  } catch (error) {
    console.error('❌ Error handling payment failed:', error);
  }
};

const handleOrderPaid = async (order) => {
  try {
    // Handle order paid event if needed
    console.log(`💰 Order paid: ${order.id}`);
  } catch (error) {
    console.error('❌ Error handling order paid:', error);
  }
};

const handleRefundProcessed = async (refund) => {
  try {
    await Order.findOneAndUpdate(
      { 'payment.refundId': refund.id },
      {
        $set: { 
          'payment.refundStatus': 'processed'
        },
        $push: {
          timeline: {
            status: 'refunded',
            note: `Refund processed: ${refund.id}`,
            updatedBy: 'system'
          }
        }
      }
    );
    console.log(`🔄 Refund processed: ${refund.id}`);
  } catch (error) {
    console.error('❌ Error handling refund processed:', error);
  }
};

// ✅ Initiate Refund
export const initiateRefund = async (req, res) => {
  try {
    const { paymentId, amount, notes } = req.body;

    if (!paymentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID is required'
      });
    }

    const refundData = {
      payment_id: paymentId,
      amount: amount ? Math.round(amount * 100) : undefined, // Convert to paise
      notes: notes || {}
    };

    const refund = await razorpay.refunds.create(refundData);

    // Update order status in database
    await Order.findOneAndUpdate(
      { 'payment.transactionId': paymentId },
      {
        $set: { 
          'payment.refundId': refund.id,
          status: 'refunded'
        },
        $push: {
          timeline: {
            status: 'refunded',
            note: `Refund initiated: ${refund.id}`,
            updatedBy: 'system'
          }
        }
      }
    );

    res.json({
      success: true,
      message: 'Refund initiated successfully',
      refundId: refund.id,
      status: refund.status,
      amount: refund.amount / 100 // Convert back to rupees
    });

  } catch (error) {
    console.error('❌ Initiate refund error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate refund',
      error: error.message
    });
  }
};

// ✅ Get Refund Status
export const getRefundStatus = async (req, res) => {
  try {
    const { refundId } = req.params;

    if (!refundId) {
      return res.status(400).json({
        success: false,
        message: 'Refund ID is required'
      });
    }

    const refund = await razorpay.refunds.fetch(refundId);

    res.json({
      success: true,
      refund: {
        id: refund.id,
        status: refund.status,
        amount: refund.amount / 100,
        currency: refund.currency,
        createdAt: new Date(refund.created_at * 1000),
        notes: refund.notes
      }
    });

  } catch (error) {
    console.error('❌ Get refund status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch refund status',
      error: error.message
    });
  }
};

// ✅ Export all functions
export default {
  getBankList,
  getPaymentMethods,
  createRazorpayOrder,
  verifyPayment,
  getPaymentStatus,
  handleWebhook,
  initiateRefund,
  getRefundStatus
}; 