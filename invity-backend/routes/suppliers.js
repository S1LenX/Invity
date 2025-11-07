const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, supplierController.getAllSuppliers);
router.post('/', authMiddleware, checkRole('Admin', 'Manager'), supplierController.createSupplier);
router.put('/:id', authMiddleware, checkRole('Admin', 'Manager'), supplierController.updateSupplier);
router.delete('/:id', authMiddleware, checkRole('Admin'), supplierController.deleteSupplier);

module.exports = router;