const Order = require('../models/Order');

exports.placeOrder = async (req, res, next) => {
  try {
    const { kitchenId, foodItem, deliveryAddress } = req.body;

    if (!kitchenId || !foodItem || !deliveryAddress) {
      return res.status(400).json({ success: false, message: "Please provide all required fields" });
    }

    const newOrder = await Order.create({
      patient: req.user._id,
      kitchen: kitchenId,
      foodItem,
      deliveryAddress
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: newOrder
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ patient: req.user._id }).populate('kitchen', 'name location');
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.updatePatientOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['accepted', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status update" });
    }

    const order = await Order.findOneAndUpdate(
      { _id: id, patient: req.user._id, status: 'quoted' },
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found or already processed" });
    }

    res.json({ success: true, message: "Order status updated", data: order });
  } catch (error) {
    next(error);
  }
};
