/**
 * Authentication middleware.
 *
 * Validates the JWT bearer token, attaches decoded user data to the request,
 * and rejects unauthorized requests with HTTP 401 responses.
 */
const jwt = require("jsonwebtoken")
const { JWT_SECRET } = require("../config/env")

/**
 * Verify the request authorization header and decode the JWT.
 */
const authontication = (req, res, next) => {
    try {
        const authHeaders = req.headers.authorization
        if (!authHeaders || !authHeaders.startsWith("Bearer ")) {
            return res.status(401).json({
                status: 401,
                message: "No token provided or invalid format"
            })
        }
        const token = authHeaders.split(" ")[1]
        if (!token) {
            return res.status(401).json({
                status: 401,
                Message: "Unathorized"
            })
        }
        const decoded = jwt.verify(token, JWT_SECRET)
        //query to db 
        req.user = decoded
        next()

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired. Please login again." });
        }
        res.status(401).json({ message: "Invalid token" });
    }

}

module.exports = { authontication }