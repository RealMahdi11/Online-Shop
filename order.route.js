/**
 * Order routes.
 *
 * Handles order creation, user order retrieval, admin order management,
 * and order cancellation/deletion actions.
 */
const { createOrder, getUserOrders, updateOrderStatus, getAllOrders, deleteOrder, cancelOrder } = require("../controllers/order.controller")
const isAdmin = require("../middlewares/admin.middleware")
const { authontication } = require("../middlewares/auth.middleware")

const router=require("express").Router()

router.post("/create",authontication,createOrder)
router.get("/get-user-orders",authontication,getUserOrders)
router.get("/get-all-orders",authontication,isAdmin,getAllOrders)
router.put("/update-status/:id",authontication,isAdmin,updateOrderStatus)
router.delete("/delete/:id",authontication,isAdmin,deleteOrder)
router.patch("/cancel/:id",authontication,cancelOrder)







module.exports={orderRouter:router}