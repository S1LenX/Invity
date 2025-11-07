const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// All users can view alerts
router.get('/', authMiddleware, alertController.getAllAlerts);

// Only Admin and Manager can acknowledge/delete alerts
router.put('/:id/acknowledge', authMiddleware, checkRole('Admin', 'Manager'), alertController.acknowledgeAlert);
router.delete('/:id', authMiddleware, checkRole('Admin', 'Manager'), alertController.deleteAlert);

module.exports = router;