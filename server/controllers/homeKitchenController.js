const User = require('../models/User');
const Order = require('../models/Order');

exports.getNearbyKitchens = async (req, res, next) => {
  try {
    // Simply fetch all home kitchens, no matter the location
    const kitchens = await User.find({ role: 'homeKitchen' }).select('-password');
    res.json({ success: true, count: kitchens.length, data: kitchens });
  } catch (error) {
    next(error);
  }
};

exports.getKitchenOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ kitchen: req.user._id })
      .populate('patient', 'name email'); // populating patient info
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, price } = req.body;

    const updateFields = { status };
    if (price !== undefined) {
      updateFields.price = price;
    }

    const order = await Order.findOneAndUpdate(
      { _id: id, kitchen: req.user._id },
      updateFields,
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found or you don't have permission" });
    }

    res.json({ success: true, message: "Order status updated", data: order });
  } catch (error) {
    next(error);
  }
};
