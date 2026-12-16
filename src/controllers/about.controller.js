const About=require('../models/about.model');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');

const getAbout=catchAsync(async(_req,res)=>sendRes(res,200,'About',await About.findOne()||new About()));

const saveAbout=catchAsync(async(req,res)=>{
    const myAbout=await About.findOne()||new About();
    sendRes(res,200,'About page saved',await myAbout.set(req.body).save());
});

module.exports={getAbout,saveAbout};
