const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/inventory', authMiddleware, reportController.getInventoryReport);
router.get('/movements', authMiddleware, reportController.getStockMovementsReport);

module.exports = router;