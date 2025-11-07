const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.getCurrentUser);

// Add this for testing
router.get('/test', (req, res) => {
    res.json({ success: true, message: 'Auth route working!' });
});

module.exports = router;