/**
 * User model.
 *
 * Contains authentication credentials, profile details, and role flags
 * for application users.
 */
const { default: mongoose } = require("mongoose");

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    isSuperAdmin: { type: Boolean, default: false },
    refreshToken: { type: String, default: null },
    
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    phone: { type: String, default: "" },
    postalCode: { type: String, default: "" },
    address: { type: String, default: "" },
    
    city: { type: String, default: "" },
    province: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
},
{ timestamps: true });

module.exports = mongoose.model("User", userSchema);