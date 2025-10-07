// import express from 'express';
// import cors from 'cors';
// import helmet from 'helmet';
// import rateLimit from 'express-rate-limit';
// import { connectDB } from './config/database.js';
// // import { preventCustomerAdminAccess, logAdminActivity } from './middleware/adminSecurity.js';
// import { testPaymentEndpoints } from './controllers/testController.js';
// // Import routes
// import authRoutes from './routes/auth.js';
// import userRoutes from './routes/users.js';
// import productRoutes from './routes/products.js';
// import cartRoutes from './routes/cart.js';
// import orderRoutes from './routes/orders.js';
// import paymentRoutes from './routes/payments.js';
// // import adminAuthRoutes from './routes/adminAuth.js';
// // import adminRoutes from './routes/admin.js';

// const app = express();

// // Enhanced CORS - Separate origins for admin and customer
// app.use(cors({
//   origin: (origin, callback) => {
//     const allowedOrigins = [
//       'http://localhost:3000', // Customer frontend
//       'http://localhost:3001', // Admin frontend (if separate)
//       process.env.FRONTEND_URL,
//       process.env.ADMIN_URL
//     ].filter(Boolean);
    
//     if (!origin || allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(new Error('Not allowed by CORS'));
//     }
//   },
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key']
// }));

// // Security middleware
// app.use(helmet({
//   crossOriginResourcePolicy: { policy: "cross-origin" },
//   contentSecurityPolicy: {
//     directives: {
//       defaultSrc: ["'self'"],
//       styleSrc: ["'self'", "'unsafe-inline'"],
//       scriptSrc: ["'self'"],
//       imgSrc: ["'self'", "data:", "https:"],
//     },
//   }
// }));

// // Rate limiting - Different for admin and customer
// const customerLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 100,
//   message: 'Too many requests from this IP'
// });

// const adminLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 50, // Stricter limits for admin
//   message: 'Too many admin requests'
// });

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Apply rate limiting
// app.use('/api/', customerLimiter);
// // app.use('/api/admin/', adminLimiter);

// // Admin security middleware
// // app.use('/api/admin', preventCustomerAdminAccess);
// // app.use('/api/admin', logAdminActivity);

// // Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/products', productRoutes);
// app.use('/api/cart', cartRoutes);
// app.use('/api/orders', orderRoutes);
// app.use('/api/payments', paymentRoutes);
// // app.use('/api/admin/auth', adminAuthRoutes);
// // app.use('/api/admin', adminRoutes);
  
// // app.get('/api/test-payments', testPaymentEndpoints);
// // Health check with environment info
// app.get('/api/health', (req, res) => {
//   res.json({ 
//     status: 'OK', 
//     timestamp: new Date().toISOString(),
//     environment: process.env.NODE_ENV,
//     service: 'Kirana Store API',
//     access: 'Customer'
//   });
// });

// // Admin health check (separate endpoint)
// app.get('/api/admin/health', (req, res) => {
//   res.json({ 
//     status: 'OK', 
//     timestamp: new Date().toISOString(),
//     environment: process.env.NODE_ENV,
//     service: 'Kirana Store Admin API',
//     access: 'Admin'
//   });
// });

// // 404 handler
// app.use('*', (req, res) => {
//   res.status(404).json({ 
//     success: false, 
//     message: 'Route not found',
//     path: req.originalUrl
//   });
// });

// // Error handling middleware
// app.use((error, req, res, next) => {
//   console.error('❌ Error:', error);
  
//   // Don't leak error details in production
//   const message = process.env.NODE_ENV === 'development' 
//     ? error.message 
//     : 'Internal server error';
  
//   res.status(500).json({ 
//     success: false, 
//     message 
//   });
// });

// const PORT = process.env.PORT || 5000;

// const startServer = async () => {
//   try {
//     await connectDB();
    
//     app.listen(PORT, () => {
//       console.log('🚀 Kirana Store API Server Started');
//       console.log(`📍 Port: ${PORT}`);
//       console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
//       console.log(`🔐 Admin Panel: http://localhost:${PORT}/api/admin/health`);
//       console.log(`👤 Customer API: http://localhost:${PORT}/api/health`);
//     });
//   } catch (error) {
//     console.error('❌ Failed to start server:', error);
//     process.exit(1);
//   }
// };

// startServer();





















import express from 'express';
import cors from 'cors';
import { connectDB } from './config/database.js';
import { securityHeaders, apiRateLimit, paymentRateLimit, validateWebhookSignature } from './middleware/security.js';

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';

const app = express();

// ✅ Security Middleware
app.use(securityHeaders);

// ✅ CORS Configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID']
}));

// ✅ Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Rate limiting
app.use('/api/', apiRateLimit);
app.use('/api/payments/', paymentRateLimit);

// ✅ Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);

// ✅ Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    service: 'Kirana Store API'
  });
});

// ✅ 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found',
    path: req.originalUrl
  });
});

// ✅ Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error);
  
  const message = process.env.NODE_ENV === 'development' 
    ? error.message 
    : 'Internal server error';
  
  res.status(500).json({ 
    success: false, 
    message 
  });
});

// ✅ Server startup
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Validate environment variables
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials not configured in environment variables');
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT secret not configured');
    }

    if (!process.env.MONGODB_URI) {
      throw new Error('MongoDB URI not configured');
    }

    await connectDB();
    
    app.listen(PORT, () => {
      console.log('🚀 Kirana Store API Server Started');
      console.log(`📍 Port: ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
      console.log(`💳 Payment Gateway: Razorpay (${process.env.RAZORPAY_KEY_ID ? 'Configured' : 'Not Configured'})`);
      console.log(`🔗 Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

export default app;