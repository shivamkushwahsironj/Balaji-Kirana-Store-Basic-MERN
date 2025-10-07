import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { getUserOrders } from '../controllers/orderController.js';
import { 
  createOrder, 
  getOrder,  
  getOrderHistory  
} from '../controllers/orderController.js';

const router = express.Router();

router.use(authenticate);

router.post('/', createOrder);
router.get('/history', getOrderHistory);
router.get('/:id', getOrder);
router.get('/orders', authenticate, getUserOrders);

export default router;