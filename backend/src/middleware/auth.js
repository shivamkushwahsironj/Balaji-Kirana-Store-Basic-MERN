import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ✅ Generate JWT Token
export const generateToken = (userId) => {
  return jwt.sign(
    { userId }, 
    process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// ✅ Verify JWT Token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid token');
  }
};

// ✅ Authentication Middleware
export const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // ✅ Check if user still exists and is active
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Token invalid.'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account deactivated. Please contact support.'
      });
    }

    // ✅ Add user to request
    req.user = user;
    next();

  } catch (error) {
    console.error('❌ Authentication error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please login again.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// ✅ Admin Authentication Middleware
export const authenticateAdmin = async (req, res, next) => {
  try {
    await authenticate(req, res, () => {
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin privileges required.'
        });
      }
      next();
    });
  } catch (error) {
    next(error);
  }
};

// ✅ Payment-specific middleware
export const validatePaymentRequest = (req, res, next) => {
  const { amount, currency, paymentMethod } = req.body;
  
  const errors = [];
  
  // Validate amount
  if (!amount || amount <= 0) {
    errors.push('Valid amount is required');
  }
  
  if (amount > 1000000) { // 10 Lakh limit
    errors.push('Amount exceeds maximum limit');
  }
  
  // Validate currency
  if (!currency || currency !== 'INR') {
    errors.push('Only INR currency is supported');
  }
  
  // Validate payment method
  const allowedMethods = ['card', 'upi', 'netbanking', 'wallet', 'cod'];
  if (!paymentMethod || !allowedMethods.includes(paymentMethod)) {
    errors.push('Valid payment method is required');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid payment request',
      errors
    });
  }
  
  next();
};

// ✅ Idempotency key middleware for duplicate request prevention
export const idempotencyCheck = async (req, res, next) => {
  const idempotencyKey = req.headers['idempotency-key'];
  
  if (!idempotencyKey) {
    return next();
  }
  
  // In production, you'd check Redis or DB for existing key
  // For now, we'll just pass through
  next();
};

// ✅ Optional authentication (for public routes that might have authenticated users)
export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // If token is invalid, just continue without user
    next();
  }
};

export default {
  generateToken,
  verifyToken,
  authenticate,
  authenticateAdmin,
  validatePaymentRequest,
  idempotencyCheck,
  optionalAuth
};