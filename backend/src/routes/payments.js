// import express from 'express';
// import { authenticate } from '../middleware/auth.js';
// import { 
//   createRazorpayOrder, 
//   verifyPayment, 
//   handleWebhook,
//   getBankList,
//   getPaymentMethods,
//   getPaymentStatus,
//   initiateRefund,
//   getRefundStatus
// } from '../controllers/paymentController.js';

// // Security middleware for payment routes
// import rateLimit from 'express-rate-limit';
// import helmet from 'helmet';

// const router = express.Router();

// // ✅ Payment-specific rate limiting
// const paymentLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 10, // Limit each IP to 10 payment requests per windowMs
//   message: {
//     success: false,
//     message: 'Too many payment attempts, please try again after 15 minutes'
//   },
//   standardHeaders: true,
//   legacyHeaders: false,
// });

// const webhookLimiter = rateLimit({
//   windowMs: 1 * 60 * 1000, // 1 minute
//   max: 50, // Razorpay might send multiple webhooks
//   message: {
//     success: false,
//     message: 'Too many webhook requests'
//   }
// });

// // ✅ Security headers for payment routes
// router.use(helmet({
//   contentSecurityPolicy: {
//     directives: {
//       defaultSrc: ["'self'"],
//       scriptSrc: ["'self'", "https://checkout.razorpay.com"],
//       styleSrc: ["'self'", "'unsafe-inline'"],
//       imgSrc: ["'self'", "data:", "https:"],
//       connectSrc: ["'self'", "https://api.razorpay.com", "https://checkout.razorpay.com"]
//     }
//   }
// }));

// // ✅ Public webhook route (no authentication)
// router.post('/webhook', webhookLimiter, handleWebhook);

// // ✅ All other routes require authentication
// router.use(authenticate);

// // ✅ Payment routes with rate limiting
// router.post('/create-order', paymentLimiter, createRazorpayOrder);
// router.post('/verify', paymentLimiter, verifyPayment);
// router.get('/banks', getBankList);
// router.get('/methods', getPaymentMethods);
// router.get('/status/:orderId', getPaymentStatus);

// // ✅ Refund routes (admin functionality)
// router.post('/refund', paymentLimiter, initiateRefund);
// router.get('/refund/:refundId', getRefundStatus);

// export default router;














import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { validateWebhookSignature } from '../middleware/security.js';
import {
  createRazorpayOrder,
  verifyPayment,
  handleWebhook,
  getPaymentStatus,
  getBankList,
  getPaymentMethods,
  initiateRefund,
  getRefundStatus
} from '../controllers/paymentController.js';

const router = express.Router();

// ✅ Public webhook route (with signature validation)
router.post('/webhook', validateWebhookSignature, handleWebhook);

// ✅ All other routes require authentication
router.use(authenticate);

// ✅ Payment routes
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyPayment);
router.get('/status/:orderId', getPaymentStatus);
router.get('/banks', getBankList);
router.get('/methods', getPaymentMethods);

// ✅ Refund routes (admin functionality)
router.post('/refund', initiateRefund);
router.get('/refund/:refundId', getRefundStatus);

export default router;