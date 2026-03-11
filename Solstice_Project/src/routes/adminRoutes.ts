import express from 'express';
import { 
    getAdminDashboard, getAdminOrders, updateOrderStatus,
    getAddBookPage, postAddBook, getEditBookPage, postEditBook, deleteBook 
} from '../controllers/adminController.js';
import { requireAdmin } from '../controllers/authController.js';

const router = express.Router();

// 🛡️ Middleware: Ensure only the Admin can access these paths [cite: 61, 169]
router.use(requireAdmin);

// 📦 Product Management (CRUD) [cite: 62, 66]
router.get('/', getAdminDashboard); 
router.get('/add', getAddBookPage); 
router.post('/add', postAddBook);
router.get('/edit/:id', getEditBookPage);
router.post('/edit/:id', postEditBook);
router.post('/delete/:id', deleteBook);

// 🛒 Order Management [cite: 67, 69]
router.get('/orders', getAdminOrders); 
router.post('/orders/update', updateOrderStatus); 

export default router;