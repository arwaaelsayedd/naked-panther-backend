const {rateLimit}=require('express-rate-limit');
const myEnv=require('../config/env');
const AppError=require('../utils/appError');

const makeLimiter=(windowMs,limit,message)=>rateLimit({
    windowMs,limit,
    standardHeaders:'draft-8',
    legacyHeaders:false,
    handler:(_req,_res,next)=>next(new AppError(message,429))
});

const authLimiter=makeLimiter(15*60*1000,myEnv.authLimitMax,'Too many tries. Please wait 15 minutes and try again');
const contactLimiter=makeLimiter(60*60*1000,myEnv.contactLimitMax,'You sent many messages. Please try again in an hour');

module.exports={authLimiter,contactLimiter};
