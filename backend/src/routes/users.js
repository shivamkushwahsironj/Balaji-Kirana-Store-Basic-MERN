// backend/src/routes/users.js
import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  getLoyaltyInfo
} from '../controllers/userController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// User profile routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// ✅ ADD THESE ADDRESS ROUTES 
router.post('/addresses', addAddress);
router.put('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', deleteAddress);

// Other user routes
router.get('/loyalty', getLoyaltyInfo);

export default router;
