import express from 'express';
import { 
    getAdminDashboard, 
    getAddBookPage, 
    postAddBook, 
    getEditBookPage, 
    postEditBook, 
    deleteBook,
    getAdminOrders, 
    updateOrderStatus 
} from '../controllers/adminController.js';
import { requireAdmin } from '../controllers/authController.js';

const router = express.Router();

// 🛡️ Middleware: Ensure only the Admin can access these paths
router.use(requireAdmin);

// 📦 Product Management (CRUD) 
router.get('/', getAdminDashboard); 
router.get('/add', getAddBookPage); 
router.post('/add', postAddBook);
router.get('/edit/:id', getEditBookPage);
router.post('/edit/:id', postEditBook);
router.post('/delete/:id', deleteBook);

// 🛒 Order Management
router.get('/orders', getAdminOrders); 
router.post('/orders/update', updateOrderStatus); 

export default router;