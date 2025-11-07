const express = require('express');
const router = express.Router();
const smsController = require('../controllers/smsController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Twilio webhook (no auth - Twilio calls this)
router.post('/webhook', smsController.handleIncomingSMS);

// Manual SMS sending (authenticated)
router.post('/send', authMiddleware, checkRole('Admin', 'Manager'), smsController.sendManualSMS);

module.exports = router;