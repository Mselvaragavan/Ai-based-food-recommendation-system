const express = require('express');
const router = express.Router();
const { getNearbyKitchens, getKitchenOrders, updateOrderStatus } = require('../controllers/homeKitchenController');
const { protect, authorize } = require('../middleware/auth');

router.get('/nearby', protect, getNearbyKitchens);
router.get('/orders', protect, authorize(['homeKitchen']), getKitchenOrders);
router.patch('/order-status/:id', protect, authorize(['homeKitchen']), updateOrderStatus);

module.exports = router;
