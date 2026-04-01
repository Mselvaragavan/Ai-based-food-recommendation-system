const express = require('express');
const router = express.Router();
const { placeOrder, getMyOrders, updatePatientOrderStatus } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize(['patient']), placeOrder);
router.get('/my-orders', protect, authorize(['patient']), getMyOrders);
router.patch('/status/:id', protect, authorize(['patient']), updatePatientOrderStatus);

module.exports = router;
