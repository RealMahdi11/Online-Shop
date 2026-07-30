
/**
 * Admin authorization middleware.
 *
 * Ensures only users with admin privileges may access protected routes.

 */
const isAdmin=(req,res,next)=>{
    if(!req.user||!req.user.isAdmin){
        return res.status(403).json({
            status:403,
            message:"🚫 Access denied. Admins only"
        })
    }
    next()
}

module.exports=isAdmin