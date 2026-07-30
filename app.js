/**
 * Main Express application entrypoint.
 *
 * Configures middleware, static file serving, routing, database connectivity,
 * and global error handling for the Online Shop API.
 */
const express = require("express")
const mongoose = require("mongoose")
const dotenv = require("dotenv")
const { PORT } = require("./config/env")
const { authRouter } = require("./routes/auth.route")
const { productRouter } = require("./routes/product.route")
const { errorHandler, errorMiddleware } = require("./middlewares/error.middleware")
const { userRouter } = require("./routes/user.route")
const { cartRouter } = require("./routes/cart.route")
const { orderRouter } = require("./routes/order.route")
const cookieParser = require('cookie-parser');
const cors = require("cors");
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');


dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())
app.use("/uploads", express.static("public/uploads"))

// app.use(arcjetMiddleware)


mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ Connected to MongoDB ✅"))
.catch(err => console.log("❌Conection Error❌:", err))

app.get("/", (req, res) => {
    res.send("Working")
})

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/product", productRouter)
app.use("/api/v1/user", userRouter)
app.use("/api/v1/cart", cartRouter)
app.use("/api/v1/order", orderRouter)


app.use('/api-docs',swaggerUi.serve,swaggerUi.setup(swaggerSpec)
);

app.use((req, res, next) => {
    const error = new Error("Route not found");
    error.statusCode = 404;
    next(error);
});

app.use(errorHandler)
app.use(errorMiddleware)

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))

