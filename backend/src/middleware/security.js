import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import crypto from 'crypto';

// ✅ General API rate limiting
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ✅ Payment-specific rate limiting
export const paymentRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 payment requests
  message: {
    success: false,
    message: 'Too many payment attempts. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ✅ Enhanced security headers
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'", "https://checkout.razorpay.com"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      connectSrc: ["'self'", "https://api.razorpay.com", "https://checkout.razorpay.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"]
    }
  },
  crossOriginEmbedderPolicy: false
});

// ✅ Validate payment webhook signature
export const validateWebhookSignature = (req, res, next) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  
  if (!secret) {
    console.error('❌ Webhook secret not configured');
    return res.status(500).json({ success: false, message: 'Webhook not configured' });
  }

  const signature = req.headers['x-razorpay-signature'];
  
  if (!signature) {
    console.error('❌ Missing webhook signature');
    return res.status(400).json({ success: false, message: 'Missing signature' });
  }

  // Generate expected signature
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(req.body))
    .digest('hex');

  // Compare signatures
  if (expectedSignature !== signature) {
    console.error('🚨 Webhook signature verification failed');
    return res.status(400).json({ success: false, message: 'Invalid signature' });
  }

  console.log('✅ Webhook signature verified');
  next();
};

// ✅ CSRF protection for payment routes
export const csrfProtection = (req, res, next) => {
  if (req.method === 'POST' && req.path.includes('/payments')) {
    const csrfToken = req.headers['x-csrf-token'];
    if (!csrfToken) {
      return res.status(403).json({
        success: false,
        message: 'CSRF token required'
      });
    }
  }
  next();
};

// ✅ Export all security middleware
export default {
  apiRateLimit,
  paymentRateLimit,
  securityHeaders,
  validateWebhookSignature,
  csrfProtection
};