const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, categoryController.getAllCategories);
router.post('/', authMiddleware, checkRole('Admin', 'Manager'), categoryController.createCategory);
router.put('/:id', authMiddleware, checkRole('Admin', 'Manager'), categoryController.updateCategory);
router.delete('/:id', authMiddleware, checkRole('Admin'), categoryController.deleteCategory);

module.exports = router;