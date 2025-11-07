const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// All users can view products
router.get('/', authMiddleware, productController.getAllProducts);
router.get('/:id', authMiddleware, productController.getProductById);

// Only Admin and Manager can create/update products
router.post('/', authMiddleware, checkRole('Admin', 'Manager'), productController.createProduct);
router.put('/:id', authMiddleware, checkRole('Admin', 'Manager'), productController.updateProduct);

// Only Admin can delete products
router.delete('/:id', authMiddleware, checkRole('Admin'), productController.deleteProduct);

module.exports = router;