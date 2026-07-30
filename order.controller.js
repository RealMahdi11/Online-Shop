/**
 * Order controller.
 *
 * Manages order creation, retrieval, cancellation, deletion, and administrative
 * order status updates while enforcing inventory and access rules.
 */
const mongoose = require("mongoose");
const Cart = require("../models/cart.model");
const Order = require("../models/order.model");
const Product = require("../models/products.model");
const User = require("../models/user.model"); 

/**
 * Create a new order from the authenticated user's cart.
 *
 * Validates cart contents, checks inventory for each item, decrements stock,
 * creates the order document, and clears the user's cart.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
// =========================
// CREATE ORDER 
// =========================
const createOrder = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { fullName, phone, postalCode, shippingAddress } = req.body;
    const cart = await Cart.findOne({ user: userId }).populate("products.product");
    if (!cart || cart.products.length === 0) {
      return res.status(400).json({
        status: 400,
        message: "Cart is empty"
      });
    }
    let totalPrice = 0;
    const productsData = [];
    for (const item of cart.products) {
      const product = await Product.findById(item.product._id);
      if (!product) {
        return res.status(404).json({
          status: 404,
          message: "Product not found"
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          status: 400,
          message: `Quantity exceeds available stock for ${product.name}`
        });
      }
      product.stock -= item.quantity;
      await product.save();
      totalPrice += product.price * item.quantity;
      productsData.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: item.price || product.price
      });
    }

    const order = await Order.create({
      user: userId,
      products: productsData,
      totalPrice,
      status: "Pending",
      fullName: fullName || "",
      phone: phone || "",
      shippingAddress: shippingAddress || "",
      postalCode: postalCode || "",
      customerInfo: {
        fullName: fullName || "",
        phone: phone || "",
        address: shippingAddress || "",
        postalCode: postalCode || ""
      }
    });
    if (fullName || phone || shippingAddress) {
      const nameParts = fullName ? fullName.split(" ") : [];
      await User.findByIdAndUpdate(userId, {
        $set: {
          firstName: nameParts[0] || "",
          lastName: nameParts.slice(1).join(" ") || "",
          phone: phone || "",
          postalCode: postalCode || "",
          address: shippingAddress || ""
        }
      });
    }
    cart.products = [];
    await cart.save();
    return res.status(201).json({
      status: 201,
      message: "Order created successfully",
      order
    });
  } catch (error) {
    console.error("❌ error in createOrder:", error);
    next(error);
  }
};

// =========================
// GET USER ORDERS
// =========================
/**
 * Retrieve orders for the authenticated user.
 *
 * Returns a sorted history of orders, populated with product details.
 */
const getUserOrders = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({ user: userId })
      .populate("products.product")
      .sort({ createdAt: -1 });
    if (!orders.length) {
      return res.status(200).json({
        status: 200,
        orders: []
      });
    }
    return res.status(200).json({
      status: 200,
      orders
    });
  } catch (error) {
    next(error);
  }
};
// =========================
// CANCEL ORDER
// =========================
/**
 * Cancel an existing order for the authenticated user.
 *
 * Only pending orders are cancellable, and this restores product stock
 * to maintain inventory consistency.
 */
const cancelOrder = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const orderId = req.params.id;
    const order = await Order.findById(orderId).populate("products.product");
    if (!order) {
      return res.status(404).json({
        status: 404,
        message: "Order not found"
      });
    }
    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({
        status: 403,
        message: "Not allowed"
      });
    }
    const allowedStatuses = ["Pending"];
    if (!allowedStatuses.includes(order.status)) {
      return res.status(400).json({
        status: 400,
        message: "Order cannot be canceled in this status"
      });
    }
    for (const item of order.products) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: item.quantity }
      });
    }
    order.status = "Canceled";
    await order.save();
    return res.status(200).json({
      status: 200,
      message: "Order canceled successfully"
    });
  } catch (error) {
    next(error);
  }
};

// =========================
// DELETE ORDER
// =========================
/**
 * Delete a pending order.
 *
 * This action is restricted to pending orders and may be performed by the
 * order owner or an admin user.
 */
const deleteOrder = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const orderId = req.params.id;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        status: 404,
        message: "Order not found"
      });
    }
    if (order.status !== "Pending") {
      return res.status(400).json({
        status: 400,
        message: "Only pending orders can be cancelled"
      });
    }
    if (order.user.toString() !== userId.toString() && !req.user.isAdmin) {
      return res.status(403).json({
        status: 403,
        message: "Not allowed"
      });
    }
    await Order.findByIdAndDelete(orderId);
    return res.status(200).json({
      status: 200,
      message: "Order cancelled successfully"
    });

  } catch (error) {
    next(error);
  }
};

// =========================
// ADMIN UPDATE STATUS
// =========================
/**
 * Update the status of an order.
 *
 * Intended for admin use, this endpoint updates order status and returns
 * the updated order document.
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id,{ status: req.body.status },{ new: true }).populate("products.product");
    if (!order) {
      return res.status(404).json({
        status: 404,
        message: "Order not found"
      });
    }
    res.status(200).json({
      status: 200,
      message: "Order updated successfully",
      order
    });
  } catch (error) {
    next(error);
  }
};

// =========================
// GET ALL ORDERS (ADMIN)
// =========================
/**
 * Retrieve all orders for administrative review.
 *
 * This endpoint returns every order in the system with user contact data
 * to support order management and fulfillment.
 */
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate("user", "username email").sort({ createdAt: -1 });

    res.status(200).json({
      status: 200,
      orders,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {createOrder, getUserOrders, getAllOrders,updateOrderStatus, deleteOrder,cancelOrder};