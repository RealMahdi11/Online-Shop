/**
 * User routes.
 *
 * Provides endpoints for user profile updates, retrieval, deletion, and admin role toggle.
 */
const { updateUser, deleteUser, getAllUsers, getUser, toggleAdmin } = require("../controllers/user.controller")
const isAdmin = require("../middlewares/admin.middleware")
const { authontication } = require("../middlewares/auth.middleware")

const router = require("express").Router()

router.put("/update/:id", authontication, updateUser)
router.get("/get-all", authontication, isAdmin, getAllUsers)
router.get("/get-one/:id", authontication, getUser)
router.delete("/delete/:id", authontication, deleteUser)
router.put("/toggle-admin/:id", authontication, isAdmin, toggleAdmin)


module.exports = { userRouter: router }