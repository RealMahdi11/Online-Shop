/**
 * Global error response middleware.
 *
 * Sends a standardized error payload for runtime errors that occur during
 * request processing, including the stack trace in development mode.
 */
const errorHandler = (err,req, res, next) => {
    console.log("❌ Error caught by middleware:", err.message);
    console.log(req.path)
    const statusCode = err.statusCode || 500
    res.status(statusCode).json({
        success: false,
        status: statusCode,
        message: err.message || "Internal Server Error",
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined
    })
}
/**
 * Normalize known Mongoose and validation errors.
 *
 * Converts common database error types into more meaningful HTTP responses.
 */
const errorMiddleware = (err, req, res, next) => {
    try {
        let error = { ...err }
        error.message = err.message
        console.error(err)
        // Mongoose bad objectId

        if (err.name == "CastError") {
            const message = "resource not found"
            error = new Error(message)
            error.statusCode = 404
        }

        // mongoose duplicate key
        if (err.code == 11000) {
            const message = "Duplicate field value entered"
            error = new Error(message)
            error.statusCode = 400
        }
        // mongoose validation error
        if (err.name == "ValidationError") {
            const message = Object.values(err.errors).map(val => val.message)
            error = new Error(message.join(', '))
            error.statusCode = 400
        }
        res.status(error.statusCode || 500).json({ success: false, error: error.message || "Server Error" })
    } catch (error) {
        next(error)
    }
}
module.exports={errorHandler,errorMiddleware}