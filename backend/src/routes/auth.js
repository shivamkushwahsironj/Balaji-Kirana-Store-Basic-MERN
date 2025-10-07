import express from 'express';
import { 
  sendOTP, 
  verifyOTP
} from '../controllers/authController.js';
import { healthCheck, deepHealthCheck } from '../controllers/healthController.js';

const router = express.Router();

// Public routes
router.get('/health', healthCheck);
router.get('/deep-health', deepHealthCheck);
router.post('/otp', sendOTP);
router.post('/verify', verifyOTP);

export default router;