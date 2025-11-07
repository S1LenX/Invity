const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// All authenticated users can view stock
router.get('/', authMiddleware, stockController.getAllStock);

// All authenticated users can update stock (business requirement)
router.put('/:id', authMiddleware, stockController.updateStock);

// All authenticated users can view movements
router.get('/movements/:id', authMiddleware, stockController.getStockMovements);

module.exports = router;