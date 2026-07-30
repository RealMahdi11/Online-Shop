/**
 * Product controller.
 *
 * Handles creation, retrieval, updating, and deletion of product records,
 * including local image upload handling via multer.
 */
const Product = require("../models/products.model")
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/uploads"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

/**
 * Multer middleware configured for local product image storage.
 *
 * Images are stored under public/uploads and served via the static route.
 */
const upload = multer({ storage });
// =========================
// Create Product
// =========================
/**
 * Create a new product record.
 *
 * Supports optional file upload and attaches the final image path to the product.
 */
const createProduct = async (req, res, next) => {
  try {
    const image = req.file
      ? "/uploads/" + req.file.filename
      : "";
    const product = await Product.create({
      ...req.body,
      image
    });
    return res.status(201).json({
      status: 201,
      message: "Product created successfully",
      product
    });
  } catch (error) {
    next(error);
  }
};
// =========================
// GET ALL PRODUCTS
// =========================
/**
 * Retrieve all products.
 *
 * Returns the complete product catalog without authentication checks.
 */
const getAllProducts = async (req, res, next) => {
    try {
        const products = await Product.find()
        return res.status(200).json({
            status: 200,
            message: "Here is the All Products",
            products
        })
    } catch (error) {
        next(error)
    }
}
// =========================
// GET PRODUCT
// =========================
/**
 * Retrieve a single product by ID.
 *
 * Returns 404 when the referenced product does not exist.
 */
const getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id)
        if (!product) {
            return res.status(404).json({
                status: 404,
                message: "Product not found",
            })
        }
        return res.status(200).json({
            status: 200,
            message: "Successful",
            product
        })
    } catch (error) {
        next(error)
    }
}
// =========================
// Update Product
// =========================
/**
 * Update product details and optionally replace the product image.
 *
 * Ensures the product exists before applying updates and returns the updated
 * document.
 */
const updateProduct = async (req, res, next) => {
  try {
    const findProduct = await Product.findById(req.params.id);
    if (!findProduct) {
      return res.status(404).json({
        status: 404,
        message: "Product not found",
      });
    }
    const updateData = { ...req.body };
    if (req.file) {
      updateData.image = "/uploads/" + req.file.filename;
    }
    const updated = await Product.findOneAndUpdate(
      { _id: req.params.id },
      updateData,
      { new: true }
    );
    return res.status(200).json({
      status: 200,
      message: "Product updated successfully",
      product: updated
    });
  } catch (error) {
    next(error);
  }
};
// =========================
// Delete Product
// =========================
/**
 * Delete a product by ID.
 *
 * Returns a confirmation response and preserves the product deletion logic
 * without cascading dependencies.
 */
const deleteProduct = async (req, res, next) => {
    try {
        const findProduct = await Product.findById(req.params.id)
        if (!findProduct) {
            return res.status(404).json({
                status: 404,
                message: "Product not found",
            })
        }
        const deleteProduct = await Product.deleteOne({ _id: req.params.id })
        return res.status(200).json({
            status: 200,
            message: "Product deleted",
            deleteProduct
        })

    } catch (error) {
        next(error)

    }

}

module.exports = { createProduct, getAllProducts, getProduct, updateProduct,deleteProduct,upload }