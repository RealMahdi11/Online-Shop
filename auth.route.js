/**
 * Authentication routes.
 *
 * Exposes sign-up and login endpoints for client authentication.
 */
const express=require("express")
const {signUp ,logIn} = require("../controllers/auth.controller")
const router=express.Router()

router.post("/sign-up",signUp)
router.post("/log-in",logIn)


module.exports={authRouter:router}
