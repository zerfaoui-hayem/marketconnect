const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const verifyToken = require('../middleware/auth.middleware');

router.get('/stats', verifyToken, adminController.getStats);
router.get('/users', verifyToken, adminController.getUsers);
router.delete('/users/:id', verifyToken, adminController.deleteUser);
router.get('/products', verifyToken, adminController.getProducts);
router.patch('/products/:id/status', verifyToken, adminController.updateProductStatus);

module.exports = router;