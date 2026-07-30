/**
 * Product routes.
 *
 * Offers product creation, retrieval, updating, and deletion endpoints.
 */
const router=require("express").Router()
const { createProduct, getAllProducts, updateProduct, deleteProduct, getProduct, upload } = require("../controllers/product.controller")
const isAdmin = require("../middlewares/admin.middleware")
const { authontication } = require("../middlewares/auth.middleware")


router.post("/create",authontication,isAdmin,upload.single("image"),createProduct)
router.get("/get-all",getAllProducts)
router.get("/get-one/:id",getProduct)
router.put("/update/:id",authontication,isAdmin,upload.single("image"),updateProduct)
router.delete("/delete/:id",authontication,isAdmin,deleteProduct)


module.exports={productRouter:router}