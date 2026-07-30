/**
 * Authentication controller.
 *
 * Handles user registration and login flows, including validation, password hashing,
 * and JWT token issuance.
 */
const User = require("../models/user.model")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const { JWT_SECRET, JWT_EXPIRED } = require("../config/env")
const { signUpSchema, loginSchema } = require("../validators/user.validator")

/**
 * Handle user registration.
 *
 * Validates the request body, ensures the email is not already used,
 * hashes the password, saves the user, and returns a JWT token.
 *
 */
// =======================
// User sign up
// =======================
const signUp = async (req, res, next) => {
    try {
        const { username, email, password } = req.body
        const data=await signUpSchema.validateAsync(req.body)
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(403).json({
                status: 403,
                message: "User already Exist"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({ username, email, password: hashedPassword })
        await user.save()
        const token = jwt.sign({ _id: user._id, username: user.username, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: JWT_EXPIRED })

        res.status(201).json({
            status: 201,
            message: "User created successfully",
            data: user,
            token
        })
    } catch (error) {
        next(error)
    }
}
/**
 * Handle user login.
 *
 * Validates credentials and returns a JWT token when authentication succeeds.
 *
 */
// =======================
// User log in
// =======================
const logIn = async (req, res, next) => {
    try {
        const { email, password } = req.body
        const data=await loginSchema.validateAsync(req.body)
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({
                status: 400,
                message: "User has not signedUp yet"
            })
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            res.status(401).json({
                status: 401,
                message: "Password is wrong"
            })
        }

        const token = jwt.sign({ _id: user._id, username: user.username, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: JWT_EXPIRED })

        res.status(201).json({
            status: 201,
            message: "User logedin successfully",
            data: { user_id: user._id, email: user.email, username: user.username },
            token
        })

    } catch (error) {
        next(error)

    }
}



module.exports = { signUp, logIn }