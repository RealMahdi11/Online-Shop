
/**
 * Arcjet middleware example.
 *
 * This file preserves commented template code for Arcjet request protection,
 * bot detection, and rate limiting. It is not active in the current setup.
 */
// import aj from "@arcjet/node";


// const arcjetMiddleware = async (req, res, next) => {
//     try {
//         const decision = await aj.protect(req,{requested:1})
//         if (decision.isDenied()) {
//             if (decision.reason.isRateLimit()) {
//                 return res.status(429).json({ error: "Rate limit exceded" })
//             }
//             if (decision.reason.isBot()) {
//                 return res.status(403).json({ error: "Bot detected" })
//             }
//                 return res.status(403).json({ error: "Access Denied" })
//         }
//         next()
//     } catch (error) {
//         console.log(`Arcjet Middleware Error${error}`)
//         next(error)

//     }
// }
// export default arcjetMiddleware