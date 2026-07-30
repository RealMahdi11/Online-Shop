/**
 * User controller.
 *
 * Manages user profile updates, deletion, retrieval, and administrative role
 * toggling while applying validation and security checks.
 */
const User = require("../models/user.model")
const { updateUserSchema } = require("../validators/user.validator")
const bcrypt = require("bcrypt")

// =========================
// Update User
// =========================
/**
 * Update a user's profile data.
 *
 * Validates the payload, hashes password when present, and updates the user record.
 */
const updateUser = async (req, res, next) => {
    try {
        const data = await updateUserSchema.validateAsync(req.body)
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10)
        }
        const findUser = await User.findById(req.params.id)
        if (!findUser) {
            return res.status(404).json({
                status: 404,
                message: "User not found",
            })
        }
        const update = await User.findByIdAndUpdate(req.params.id, { $set: data }, { new: true }.select("-password"))
        return res.status(201).json({
            status: 201,
            message: "User updated successfully",
            updatedUsr: update
        })
    } catch (error) {
        next(error)

    }

}
// =========================
// Delete user
// =========================
/**
 * Delete a user by ID.
 *
 * Ensures the user exists before deletion and returns a standard response.
 */
const deleteUser = async (req, res, next) => {
    try {
        const existUser = await User.findById(req.params.id)
        if (!existUser) {
            return res.status(403).json({
                status: 403,
                message: "User not found"
            })
        }
        const deleteUser = await User.findByIdAndDelete(req.params.id)
        return res.status(200).json({
            status: 200,
            message: "User deleted successfully",
            deleteUser
        })
    } catch (error) {
        next(error)
    }
}
// =========================
// GET ALL USERS
// =========================
/**
 * Retrieve all user accounts.
 *
 * Intended for administrative use and returns all saved users.
 */
const getAllUsers = async (req, res, next) => {
    try {
        const allUsers = await User.find()
        if (!allUsers) {
            return res.status(403).json({
                status: 403,
                message: "No user available"
            })
        }
        return res.status(200).json({
            status: 200,
            message: "Here is tha all users",
            allUsers
        })
    } catch (error) {
        next(error)
    }
}
// =========================
// GET User
// =========================
/**
 * Retrieve a user by ID.
 *
 * Returns 404 when the user does not exist.
 */
const getUser = async (req, res, next) => {
    const user = await User.findById(req.params.id)
    if (!user) {
        return res.status(404).json({
            status: 404,
            message: "User not found",
        })
    }
    return res.status(200).json({
        status: 200,
        message: "Here is tha user",
        user
    })
}
// =========================
// Tooggle Admin
// =========================
/**
 * Toggle a user's admin role.
 *
 * Only a super admin may change another user's admin status,
 * and super admin status itself cannot be modified.

 */
const toggleAdmin = async (req, res, next) => {
    try {
        const currentUser = await User.findById(req.user._id);
        if (!currentUser.isSuperAdmin) {
            return res.status(403).json({
                status: 403,
                message: "Just superAdmin allows"
            });
        }
        const userId = req.params.id;
        const user = await User.findById(userId);
        if (!user) {

            return res.status(404).json({
                status: 404,
                message: "User not found"
            });
        }
        if (user.isSuperAdmin) {
            return res.status(403).json({
                status: 403,
                message: "Changing superAdmin is not allowed"
            });
        }
        user.isAdmin = !user.isAdmin;
        await user.save();
        return res.status(200).json({
            status: 200,
            message: user.isAdmin
                ? "User change to admin"
                : "Admin has been deleted",
            user
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { updateUser, deleteUser, getAllUsers, getUser, toggleAdmin }