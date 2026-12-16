const jwt=require('jsonwebtoken');
const myEnv=require('../config/env');
const User=require('../models/user.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');

const readUser=async(req)=>{
    const [myType,myToken]=(req.headers.authorization||'').split(' ');
    if(myType!=='Bearer'||!myToken) return null;
    try{
        const myPayload=jwt.verify(myToken,myEnv.jwtSecret,{algorithms:['HS256']});
        return await User.findById(myPayload.id);
    }catch(myError){
        if(myError instanceof jwt.JsonWebTokenError) return null;
        throw myError;
    }
};

// Must be logged in
const protect=catchAsync(async(req,_res,next)=>{
    req.user=await readUser(req);
    if(!req.user) throw new AppError('Please log in first',401);
    next();
});

// Guests are welcome, but we want to know if it is an admin
const optionalAuth=catchAsync(async(req,_res,next)=>{
    req.user=await readUser(req);
    next();
});

const allowTo=(...myRoles)=>(req,_res,next)=>
    next(myRoles.includes(req.user.role)?undefined:new AppError('You are not allowed to do this',403));

const adminOnly=[protect,allowTo('admin')];

module.exports={protect,optionalAuth,allowTo,adminOnly};
