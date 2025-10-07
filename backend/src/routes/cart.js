// backend/src/routes/cart.js
import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} from '../controllers/cartController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// ✅ Yeh routes properly define karo
// backend/src/routes/cart.js - REQUIRED ROUTES
router.get('/', getCart); // GET /api/cart
router.post('/items', addToCart); // POST /api/cart/items
router.put('/items/:productId/:variantId', updateCartItem);
router.delete('/items/:productId/:variantId', removeFromCart);
router.delete('/clear', clearCart); // DELETE /api/cart/clear

export default router;