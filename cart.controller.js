/**
 * Cart controller.
 *
 * Manages shopping cart operations including add/remove actions, quantity
 * adjustments, and cart retrieval for authenticated users.
 */
const Cart = require("../models/cart.model")
const Product = require("../models/products.model")

// =========================
// create CART
// =========================

/**
 * Add a product to the user's cart or update quantity when already present.
 *
 * Supports product ID from URL params or request body. Validates stock availability
 * and uses the product snapshot price to preserve pricing at the time of cart update.
 */
const createCart = async (req, res, next) => {
  try {
    const userId = req.user._id;
    // 🔹 پشتیبانی از هر دو روش: params و body
    const productId = req.params.id || req.body.productId;
    // 🔹 دریافت quantity با پشتیبانی از بدنه و پارامتر
    let quantity = Number(req.body.quantity) || 1;
    // اعتبارسنجی quantity
    if (quantity < 1) {
      return res.status(400).json({
        status: 400,
        message: "تعداد باید حداقل 1 باشد"
      });
    }
    // پیدا کردن محصول و بررسی موجودی
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        status: 404,
        message: "محصول پیدا نشد"
      });
    }
    // پیدا کردن یا ساختن سبد خرید
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = await Cart.create({
        user: userId,
        products: []
      });
    }
    // پیدا کردن محصول در سبد خرید
    const existingProduct = cart.products.find(
      item => item.product.toString() === productId
    );
    // محاسبه تعداد جدید برای بررسی موجودی
    const newQuantity = existingProduct 
      ? existingProduct.quantity + quantity 
      : quantity;
    // بررسی موجودی انبار
    if (newQuantity > product.stock) {
      return res.status(400).json({
        status: 400,
        message: `فقط ${product.stock} عدد از این محصول در انبار موجود است`,
        availableStock: product.stock,
        currentQuantity: existingProduct?.quantity || 0,
        requestedQuantity: quantity
      });
    }
    // اضافه کردن یا به‌روزرسانی محصول در سبد
    if (existingProduct) {
      existingProduct.quantity = newQuantity;
    } else {
      cart.products.push({
        product: productId,
        quantity: quantity,
        price: product.price  // ذخیره قیمت لحظه‌ای
      });
    }
    // ذخیره در دیتابیس
    await cart.save();
    // populate برای اطلاعات کامل محصولات
    await cart.populate("products.product");
    // تعیین کد وضعیت (201 برای ایجاد جدید، 200 برای به‌روزرسانی)
    const statusCode = existingProduct ? 200 : 201;
    return res.status(statusCode).json({
      status: statusCode,
      message: existingProduct 
        ? "Product quantity in cart updated" 
        : "Product added to cart successfully",
      cart
    });
    
  } catch (error) {
    next(error);
  }
};
// =======================
// remove item from cart
// =======================
/**
 * Remove an item from the authenticated user's cart.
 *
 * If the product exists in the cart, it is removed completely from the cart
 * document and the updated cart is returned.
 */
const removeFromCart = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const productId = req.params.id;
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    cart.products = cart.products.filter(
      item => item.product.toString() !== productId
    );
    await cart.save();
    return res.status(200).json({
      message: "Product removed completely",
      cart
    });
  } catch (error) {
    next(error);
  }
};
// =======================
// Get cart
// =======================
/**
 * Retrieve the authenticated user's cart.
 *
 * Populates product references to include detailed product data in the response.
 *
 */
const getCart = async (req, res, next) => {
    try {
        const userId = req.user._id
        const cart = await Cart.findOne({ user: userId }).populate("products.product")
        if (!cart) {
            return res.status(404).json({
                status: 404,
                message: "Cart not found"
            })
        }
        return res.status(200).json({
            status: 200,
            message: "Here is your cart",
            cart
        })
    } catch (error) {
        next(error)
    }
}
// =======================
// INCREASE CART ITEM
// =======================
/**
 * Increase the quantity of a cart item by one.
 *
 * Ensures the requested quantity does not exceed current product stock.
 *
 */
const increaseCartItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const productId = req.params.id;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        status: 404,
        message: "product not found"
      });
    }
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({
        status: 404,
        message: "cart not found"
      });
    }
    const item = cart.products.find(
      p => p.product.toString() === productId
    );
    if (!item) {
      return res.status(404).json({
        status: 404,
        message: "product not in cart"
      });
    }
    if (item.quantity >= product.stock) {
      return res.status(400).json({
        status: 400,
        message: "You cannot add more than the available stock"
      });
    }
    item.quantity += 1;
    await cart.save();
    return res.status(200).json({
      status: 200,
      message: "quantity increased",
      cart
    });
  } catch (error) {
    next(error);
  }
};
// =======================
// DECREASE CART ITEM
// =======================
/**
 * Decrease the quantity of a cart item by one.
 *
 * Removes the product from the cart if quantity reaches zero, preserving
 * the cart consistency for authenticated users.
 *
 */
const decreaseCartItem = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const productId = req.params.id;
    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    const item = cart.products.find(
      p => p.product.toString() === productId
    );
    if (!item) {
      return res.status(404).json({ message: "Product not in cart" });
    }
    item.quantity -= 1;
    if (item.quantity <= 0) {
      cart.products = cart.products.filter(
        p => p.product.toString() !== productId
      );
    }
    await cart.save();
    res.status(200).json({
      message: "Quantity decreased",
      cart
    });
  } catch (err) {
    next(err);
  }
};



module.exports = { createCart, getCart,removeFromCart,increaseCartItem,decreaseCartItem }