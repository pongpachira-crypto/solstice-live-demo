import { type Request, type Response } from 'express';
import Book from '../models/Book.js';
import Order from '../models/Order.js'; // 🆕 Import Order model for management

// --- PRODUCT MANAGEMENT (CRUD) ---

export const getAdminDashboard = async (req: Request, res: Response) => {
    try {
        // 🆕 Requirements: View products by category and sort by name
        const { category, search } = req.query;
        let query: any = {};
        
        if (category) query.category = category;
        if (search) query.title = { $regex: search, $options: 'i' };

        const books = await Book.find(query).sort({ title: 1 }); // Sort by name 
        res.render('admin/dashboard', { products: books });
    } catch (error) {
        res.status(500).send("Error loading dashboard");
    }
};

export const getAddBookPage = (req: Request, res: Response) => res.render('admin/add-book');

export const postAddBook = async (req: Request, res: Response) => {
    try {
        const newBook = new Book({
            title: req.body.title,
            author: req.body.author,
            description: req.body.description,
            pricePaperback: parseFloat(req.body.pricePaperback),
            priceEbook: parseFloat(req.body.priceEbook),
            image: req.body.image,
            category: req.body.category || 'General'
        });
        await newBook.save(); 
        res.redirect('/admin'); 
    } catch (error) {
        res.status(500).send("Error saving book");
    }
};

export const deleteBook = async (req: Request, res: Response) => {
    try {
        await Book.findByIdAndDelete(req.params.id);
        res.redirect('/admin');
    } catch (error) {
        res.status(500).send("Error deleting book");
    }
};

export const getEditBookPage = async (req: Request, res: Response) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).send("Book not found");
        res.render('admin/edit-book', { book });
    } catch (error) {
        res.status(500).send("Error loading edit page");
    }
};

export const postEditBook = async (req: Request, res: Response) => {
    try {
        await Book.findByIdAndUpdate(req.params.id, {
            title: req.body.title,
            author: req.body.author,
            description: req.body.description,
            pricePaperback: parseFloat(req.body.pricePaperback),
            priceEbook: parseFloat(req.body.priceEbook),
            image: req.body.image,
            category: req.body.category || 'General'
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(500).send("Error updating book");
    }
};

// --- 🆕 ORDER MANAGEMENT (Required for A3) ---

/**
 * Requirement: View all orders with orderId, customerId, items, total, status
 */
export const getAdminOrders = async (req: Request, res: Response) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.render('admin/orders', { orders });
    } catch (error) {
        res.status(500).send("Error loading admin orders");
    }
};

/**
 * Requirement: Update status: PAID -> SHIPPED 
 */
export const updateOrderStatus = async (req: Request, res: Response) => {
    try {
        const { orderId } = req.body;
        
        // Allowed statuses per requirements: PAID, SHIPPED. 
        // Hardcoded 'Shipped' here to fix the bug where newStatus was missing.
        await Order.findByIdAndUpdate(orderId, { status: 'Shipped' });
        
        res.redirect('/admin/orders');
    } catch (error) {
        console.error("Status Update Error:", error);
        res.status(500).send("Error updating status");
    }
};