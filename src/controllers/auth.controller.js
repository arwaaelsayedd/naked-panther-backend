const jwt=require('jsonwebtoken');
const bcrypt=require('bcryptjs');
const myEnv=require('../config/env');
const User=require('../models/user.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');

const myFakeHash=bcrypt.hashSync('not-a-real-password',12);
const makeToken=(myUser)=>jwt.sign({id:myUser.id},myEnv.jwtSecret,{expiresIn:myEnv.jwtExpiresIn,algorithm:'HS256'});

const signup=catchAsync(async(req,res)=>{
    const {name,email,password}=req.body;
    if(await User.exists({email})) throw new AppError('This email is already used',409);
    const myUser=await User.create({name,email,password});
    sendRes(res,201,'Your account is ready',{token:makeToken(myUser),user:myUser});
});

const login=catchAsync(async(req,res)=>{
    const {email,password}=req.body;
    const myUser=await User.findOne({email}).select('+password');
    // Always compare something, so the reply time does not show which emails exist
    const isCorrect=await bcrypt.compare(password,myUser?.password||myFakeHash);
    if(!myUser||!isCorrect) throw new AppError('The email or password is wrong',401);
    sendRes(res,200,'Welcome back',{token:makeToken(myUser),user:myUser});
});

const me=(req,res)=>sendRes(res,200,'Your account',req.user);

module.exports={signup,login,me};
