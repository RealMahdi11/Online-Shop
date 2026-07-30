/**
 * Joi schema for product validation.
 *
 * Enforces required product fields and provides localized validation messages
 * for incorrect or missing values.
 */
const Joi = require("joi")


const productSchema=Joi.object({
    name: Joi.string().min(3).max(100).required().messages({
        "string.empty": "Product name is required",
        "string.min": "Product name must be at least 3 characters",
        "any.required": "Please provide product name",
    }),

    description: Joi.string().max(500).optional(),

    price: Joi.number().positive().required().messages({
        "number.base": "Price must be a number",
        "number.positive": "Price must be greater than zero",
    }),

    category: Joi.string().required().messages({
        "string.empty": "Category is required",
    }),

    stock: Joi.number().integer().min(0).default(0),

    image: Joi.string().uri().optional(),
});

module.exports = productSchema