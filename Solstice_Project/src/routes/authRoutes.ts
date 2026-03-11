import express from 'express';
import { getLoginPage, login, getRegisterPage, register, logout } from '../controllers/authController.js';

const router = express.Router();

router.get('/login', getLoginPage);
router.post('/login', login);
router.get('/register', getRegisterPage);
router.post('/register', register);
router.get('/logout', logout);

export default router;