import express from 'express';
import { 
  getProducts, 
  getProductById, 
  searchProducts 
} from '../controllers/productController.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/:id', getProductById);

// TODO: Add admin routes for product management
// router.post('/', authenticate, requireAdmin, createProduct);
// router.put('/:id', authenticate, requireAdmin, updateProduct);
// router.delete('/:id', authenticate, requireAdmin, deleteProduct);

export default router;