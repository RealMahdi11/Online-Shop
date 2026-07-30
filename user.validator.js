/**
 * User validation schemas.
 *
 * Provides validation rules for sign-up, login, and profile update operations.
 */
const Joi = require("joi");

const signUpSchema = Joi.object({
    username: Joi.string().min(3).max(20).required().messages({
        "string.empty": "username is required",
        "string.min": "username must be at least 3 characters",
        "any.required": "Please provide username"
    }),
    email: Joi.string().email().required().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address"
    }),
    password: Joi.string().min(4).max(20).required().messages({
        "string.empty": "Password is required",
        "string.min": "Password must be at least 6 characters long"
    }),
    isAdmin: Joi.boolean().default(false)
})

const loginSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address"
    }),
    password: Joi.string().min(4).max(20).required().messages({
        "string.empty": "Password is required"
    })

})
const updateUserSchema = Joi.object({
    username: Joi.string().min(3).max(100).optional(),
    email: Joi.string().email().optional(),
    password: Joi.string().min(4).optional(),
    isAdmin: Joi.boolean()
});

module.exports = {
    signUpSchema, loginSchema, updateUserSchema,
}