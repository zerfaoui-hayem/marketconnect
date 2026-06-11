const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const authMiddleware = require('../middleware/auth.middleware');
const orderController = require('../controllers/orders.controller');
const { placeOrder, getBuyerOrders, getFarmerOrders, updateBuyerOrder, deleteBuyerOrder } = orderController;

router.post('/place', verifyToken, placeOrder);
router.post('/confirm', authMiddleware, orderController.confirmOrders);
router.post('/:orderId/confirm', verifyToken, orderController.confirmFarmerOrder);
router.get('/my-orders', verifyToken, getBuyerOrders);
router.get('/farmer-orders', verifyToken, getFarmerOrders);
router.patch('/:orderId', verifyToken, updateBuyerOrder);
router.patch('/:id/status', authMiddleware, orderController.updateOrderStatus);
router.delete('/:orderId', verifyToken, deleteBuyerOrder);

module.exports = router;
