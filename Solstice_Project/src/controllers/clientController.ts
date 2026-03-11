import { type Request, type Response } from 'express';
import Book from '../models/Book.js';
import Order from '../models/Order.js';

const getCounts = (session: any) => ({
    cartCount: session.cart ? session.cart.length : 0,
    wishlistCount: session.wishlist ? session.wishlist.length : 0
});

export const getHomePage = async (req: Request, res: Response) => {
    try {
        let query: any = {};
        if (req.query.search) query.title = { $regex: req.query.search as string, $options: 'i' };
        if (req.query.category) query.category = req.query.category;

        const books = await Book.find(query).sort({ createdAt: -1 });
        const categories = await Book.distinct('category');
        const { cartCount, wishlistCount } = getCounts(req.session);

        res.render('client/home', { 
            products: books, 
            cartCount, 
            wishlistCount, 
            categories, 
            currentCategory: req.query.category || '', 
            searchQuery: req.query.search || '' 
        });
    } catch (error) { res.status(500).send("Error loading store"); }
};

export const getBookDetails = async (req: Request, res: Response) => {
    try {
        const book = await Book.findById(req.params.id);
        const session = req.session as any;
        const { cartCount, wishlistCount } = getCounts(session);
        let hasPurchased = session.user && book?.purchasedBy?.includes(session.user._id.toString());
        res.render('client/details', { book, cartCount, wishlistCount, hasPurchased });
    } catch (error) { res.status(500).send("Error loading details"); }
};

export const addToCart = async (req: Request, res: Response) => {
    const book = await Book.findById(req.params.id);
    const session = req.session as any;
    if (!session.cart) session.cart = [];
    session.cart.push({ _id: book?._id, title: book?.title, price: book?.pricePaperback });
    res.redirect('/cart');
};

export const getCartPage = (req: Request, res: Response) => {
    const session = req.session as any;
    const cart = session.cart || [];
    const total = cart.reduce((sum: number, item: any) => sum + item.price, 0);
    const { cartCount, wishlistCount } = getCounts(session);
    res.render('client/cart', { cart, total, cartCount, wishlistCount });
};

export const checkout = async (req: Request, res: Response) => {
    try {
        const session = req.session as any;
        const cart = session.cart || [];
        if (cart.length === 0) return res.redirect('/cart');
        const total = cart.reduce((sum: number, item: any) => sum + item.price, 0);
        const newOrder = new Order({
            userId: session.user._id,
            items: cart.map((i: any) => ({ bookId: i._id, title: i.title, price: i.price })),
            total: total,
            status: 'PAID'
        });
        await newOrder.save();
        session.cart = [];
        res.redirect('/orders');
    } catch (error) { res.status(500).send("Checkout failed"); }
};

export const getOrdersPage = async (req: Request, res: Response) => {
    try {
        const session = req.session as any;
        const orders = await Order.find({ userId: session.user._id }).sort({ createdAt: -1 });
        const { cartCount, wishlistCount } = getCounts(session);
        res.render('client/orders', { orders, cartCount, wishlistCount });
    } catch (error) { res.status(500).send("Error loading orders"); }
};

export const getAboutPage = (req: Request, res: Response) => {
    const { cartCount, wishlistCount } = getCounts(req.session);
    res.render('client/about', { cartCount, wishlistCount });
};

export const getContactPage = (req: Request, res: Response) => {
    const { cartCount, wishlistCount } = getCounts(req.session);
    res.render('client/contact', { cartCount, wishlistCount });
};

export const addToWishlist = async (req: Request, res: Response) => {
    const book = await Book.findById(req.params.id);
    const session = req.session as any;
    if (!session.wishlist) session.wishlist = [];
    if (!session.wishlist.find((i: any) => i._id === book?._id.toString())) {
        session.wishlist.push({ _id: book?._id, title: book?.title, price: book?.pricePaperback });
    }
    res.redirect('/wishlist');
};

export const getWishlistPage = (req: Request, res: Response) => {
    const session = req.session as any;
    const { cartCount, wishlistCount } = getCounts(session);
    res.render('client/wishlist', { wishlist: session.wishlist || [], cartCount, wishlistCount });
};

export const removeFromWishlist = (req: Request, res: Response) => {
    const session = req.session as any;
    if (session.wishlist) {
        session.wishlist = session.wishlist.filter((i: any) => i._id !== req.params.id);
    }
    res.redirect('/wishlist');
};

export const rateBook = async (req: Request, res: Response) => {
    try {
        const book = await Book.findById(req.params.id);
        const session = req.session as any;
        const userId = session.user._id.toString();
        if (!book?.purchasedBy?.includes(userId)) return res.status(403).send("Purchase required");
        const score = parseInt(req.body.score);
        if (!book.ratings) book.ratings = [];
        const existing = book.ratings.find(r => r.userId === userId);
        if (existing) existing.score = score;
        else book.ratings.push({ userId, score });
        const total = book.ratings.reduce((sum, r) => sum + r.score, 0);
        book.averageRating = total / book.ratings.length;
        await book.save();
        res.redirect('/book/' + book._id);
    } catch (error) { res.status(500).send("Rating error"); }
};