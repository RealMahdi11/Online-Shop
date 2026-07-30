/**
 * Order model.
 *
 * Represents completed purchases and stores order details, status,
 * customer information, and line-item metadata.
 */
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  products: [{
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  quantity: Number,
  price: Number,
  name: String,
  image: String
}],
 status: { 
    type: String, 
    enum: ["Pending", "Confirmed", "Canceled"],
    default: "Pending" 
  },
  
customerInfo: {
  fullName: String,
  phone: String,
  address: String,
  postalCode: String
},
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Order", orderSchema);