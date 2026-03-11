import { type Request, type Response, type NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

export const getRegisterPage = (req: Request, res: Response) => res.render('auth/register', { error: null });
export const getLoginPage = (req: Request, res: Response) => res.render('auth/login', { error: null });

export const register = async (req: Request, res: Response) => {
    try {
        const { username, password, role } = req.body;
        const existingUser = await User.findOne({ username });
        if (existingUser) return res.render('auth/register', { error: "Username is already taken." });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = new User({
            username,
            passwordHash,
            role: role === 'admin' ? 'admin' : 'customer'
        });

        await newUser.save();
        res.redirect('/login');
    } catch (error) {
        res.render('auth/register', { error: "An error occurred during registration." });
    }
};

// 🛡️ SMART LOGIN: Handles Brute Force Protection
export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        
        if (!user) {
            return res.render('auth/login', { error: "Invalid username or password." });
        }

        // 🛑 SECURITY CHECK: Is the account currently locked?
        if (user.lockUntil && user.lockUntil > new Date()) {
            const waitTime = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
            return res.render('auth/login', { error: `Account locked. Try again in ${waitTime} minute(s).` });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        
        // ❌ WRONG PASSWORD LOGIC
        if (!isMatch) {
            user.failedAttempts += 1;
            
            // Did they hit the limit?
            if (user.failedAttempts >= 3) {
                const lockMinutes = 5 * user.lockMultiplier; // 5 mins, then 10, then 15...
                user.lockUntil = new Date(Date.now() + lockMinutes * 60000);
                user.lockMultiplier += 1; // Escalate the penalty for next time
                user.failedAttempts = 0; // Reset the counter for the next cycle
                
                await user.save();
                return res.render('auth/login', { error: `Too many failed attempts. Account locked for ${lockMinutes} minutes.` });
            }
            
            await user.save();
            return res.render('auth/login', { error: `Invalid username or password. Warning: Attempt ${user.failedAttempts}/3.` });
        }

        // ✅ SUCCESS LOGIC: Reset all penalties!
        user.failedAttempts = 0;
        user.lockUntil = null;
        user.lockMultiplier = 1;
        await user.save();

        const session = req.session as any;
        session.user = { _id: user._id, username: user.username, role: user.role };

        if (user.role === 'admin') res.redirect('/admin');
        else res.redirect('/');
    } catch (error) {
        console.error("Login Error:", error);
        res.render('auth/login', { error: "An error occurred during login." });
    }
};

export const logout = (req: Request, res: Response) => {
    req.session.destroy(() => res.redirect('/'));
};

export const requireLogin = (req: Request, res: Response, next: NextFunction) => {
    const session = req.session as any;
    if (!session.user) return res.redirect('/login');
    next(); 
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const session = req.session as any;
    if (session.user && session.user.role === 'admin') {
        return next(); 
    }
    res.status(403).send(`
        <div style="text-align: center; margin-top: 100px; font-family: sans-serif;">
            <h1 style="color: red;">🛑 Access Denied</h1>
            <p>You must be an Administrator to view this page.</p>
            <a href="/" style="color: blue;">Return to Storefront</a>
        </div>
    `);
};