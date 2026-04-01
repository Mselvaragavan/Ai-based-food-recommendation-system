const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  kitchen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  foodItem: {
    name: { type: String, required: true },
    description: { type: String },
    quantity: { type: Number, default: 1 },
    nutrition: {
      calories: Number,
      protein: Number,
      carbs: Number,
      fats: Number
    },
    cookingNotes: [String], // e.g., ["low salt", "high protein"]
  },
  deliveryAddress: {
    street: String,
    city: String,
    zipCode: String,
    phone: { type: String, required: true },
    coordinates: {
      type: [Number] // [longitude, latitude]
    }
  },
  status: {
    type: String,
    enum: ["pending", "quoted", "accepted", "preparing", "out_for_delivery", "delivered", "rejected", "cancelled"],
    default: "pending"
  },
  price: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
