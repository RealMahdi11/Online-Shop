/**
 * Cart routes.
 *
 * Provides authenticated endpoints for cart CRUD operations and quantity management.
 */
const { createCart, getCart, removeFromCart, increaseCartItem, decreaseCartItem} = require("../controllers/cart.controller")
const { authontication } = require("../middlewares/auth.middleware")

const router=require ("express").Router()

router.delete("/delete/:id",authontication,removeFromCart)
router.post("/increase/:id",authontication,increaseCartItem)
router.post("/decrease/:id",authontication,decreaseCartItem)
router.post("/add/:id",authontication,createCart)
router.post("",authontication,createCart)
router.get("/get",authontication,getCart)



module.exports={cartRouter:router}