import express from 'express';
import { registerUser, loginUser, forgotPassword, resetPassword, sendOTP, verifyOTP, logoutUser, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resetToken', resetPassword);
router.post('/sendotp', sendOTP);
router.post('/verifyotp', verifyOTP);




router.post('/logout', logoutUser);

router.get('/profile', protect, (req, res) => {
    res.json({ message: "Access granted", user: req.user });
});
router.put('/profile', protect, updateProfile);

import passport from 'passport';
import { socialAuthCallback } from '../controllers/authController.js';

// Helper middleware: ensure the named passport strategy is registered
const ensureStrategy = (name) => (req, res, next) => {
    if (!passport._strategy || !passport._strategy(name)) {
        return res.status(503).json({ error: `${name} OAuth not configured on server` });
    }
    next();
};

// Google Auth
router.get('/google', ensureStrategy('google'), passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account', // Force account selection every time
    session: false
}));

router.get('/google/callback', ensureStrategy('google'), (req, res, next) => {
    passport.authenticate('google', { session: false }, (err, user, info) => {
        if (err) {
            console.error('Google Auth Error:', err);
            return res.redirect(`http://localhost:5173/login?error=${encodeURIComponent(err.message || 'Login failed')}`);
        }
        if (!user) {
            return res.redirect('http://localhost:5173/login?error=Authentication Failed');
        }
        req.user = user;
        next();
    })(req, res, next);
}, socialAuthCallback);

// LinkedIn Auth
router.get('/linkedin', ensureStrategy('linkedin'), passport.authenticate('linkedin', { session: false }));

router.get('/linkedin/callback', ensureStrategy('linkedin'), (req, res, next) => {
    passport.authenticate('linkedin', { session: false }, (err, user, info) => {
        if (err) {
            console.error('LinkedIn Auth Error:', err);
            return res.redirect(`http://localhost:5173/login?error=${encodeURIComponent(err.message || 'Login failed')}`);
        }
        if (!user) {
            return res.redirect('http://localhost:5173/login?error=Authentication Failed');
        }
        req.user = user;
        next();
    })(req, res, next);
}, socialAuthCallback);

export default router;
