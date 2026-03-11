import express from 'express';
import { 
    getHomePage, getBookDetails, getAboutPage, getContactPage, 
    getCartPage, addToCart, checkout, getOrdersPage,
    getWishlistPage, addToWishlist, removeFromWishlist, rateBook 
} from '../controllers/clientController.js';
import { requireLogin } from '../controllers/authController.js';

const router = express.Router();

// 🏠 Home & Browsing
router.get('/', getHomePage); 
router.get('/about', getAboutPage); 
router.get('/contact', getContactPage); 
router.get('/book/:id', getBookDetails); 

// 🛒 Cart & Checkout
router.get('/cart', getCartPage); 
router.post('/cart/add/:id', addToCart); 
router.post('/checkout', requireLogin, checkout); 

// 📦 Orders
router.get('/orders', requireLogin, getOrdersPage); 

// ❤️ Bonus: Wishlist
router.get('/wishlist', requireLogin, getWishlistPage);
router.post('/wishlist/add/:id', requireLogin, addToWishlist);
router.post('/wishlist/remove/:id', requireLogin, removeFromWishlist);

// ⭐ Bonus: Rating
router.post('/book/:id/rate', requireLogin, rateBook);

export default router;