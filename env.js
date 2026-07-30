/**
 * Configuration values read from environment variables.
 *
 * The application depends on these values for server port, MongoDB connection,
 * JWT signing, and optional Arcjet protection settings.
 */
require("dotenv").config()

module.exports={ PORT:process.env.PORT,MONGO_URI:process.env.MONGO_URI,JWT_SECRET: process.env.JWT_SECRET,JWT_EXPIRED:process.env.JWT_EXPIRED,ARCJET_KEY:process.env.ARCJET_KEY,ARCJET_ENV:process.env.ARCJET_ENV}
