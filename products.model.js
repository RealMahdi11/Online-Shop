/**
 * Product model.
 *
 * Stores product catalog data including name, price, stock, category, and image path.
 */
const { default: mongoose } = require("mongoose");

const productSchema =new mongoose.Schema({
    name:{type:String,required:true},
    price:{type:Number,required:true},
    stock:{type:Number,default:0},
    category: {type: String,required: true},
    image: {type: String},
},
 { timestamps: true })

module.exports=mongoose.model("Product",productSchema)