import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import session from 'express-session';

// 📂 Data & Database
import { connectDB } from '../data/database.js';

// 📂 Router Imports (Replacing individual controller imports)
import clientRoutes from './routes/clientRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

// 🛠️ Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: 'solstice-team-of-three-secret',
    resave: false,
    saveUninitialized: true
}));

// 🛠️ Global Middleware for Locals (Now your sidebar partial can access user data everywhere)
app.use((req, res, next) => {
    res.locals.user = (req.session as any).user || null;
    res.locals.currentPath = req.path; 
    next();
});

// 🎨 View Engine Setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(express.static(path.join(__dirname, '../public')));

// 🚀 Route Integration (This replaces all the app.get/post clutter!) 
app.use('/', authRoutes);
app.use('/', clientRoutes);
app.use('/admin', adminRoutes); // This prefixes all back-office routes with /admin [cite: 173]

// 🛰️ Server Initialization
connectDB().then(() => {
    app.listen(PORT, () => console.log(`🚀 Solstice Store running on http://localhost:${PORT}`));
});