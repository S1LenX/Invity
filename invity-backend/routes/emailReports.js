const express = require('express');
const router = express.Router();
const emailReportController = require('../controllers/emailReportController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Only Admin and Manager can trigger email reports
router.post('/daily', authMiddleware, checkRole('Admin', 'Manager'), emailReportController.sendDailyReport);
router.post('/weekly', authMiddleware, checkRole('Admin', 'Manager'), emailReportController.sendWeeklyReport);

module.exports = router;