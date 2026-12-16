const Page=require('../models/page.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const {PAGE_SLUGS}=require('../utils/constants');

const listPages=catchAsync(async(_req,res)=>sendRes(res,200,'Pages',await Page.find().sort({slug:1})));

const getPage=catchAsync(async(req,res)=>{
    const myPage=await Page.findOne({slug:req.params.slug});
    if(!myPage) throw new AppError('This page was not found',404);
    sendRes(res,200,'Page',myPage);
});

// Updates the page, or makes it if it is not there yet
const savePage=catchAsync(async(req,res)=>{
    const {slug}=req.params;
    if(!PAGE_SLUGS.includes(slug)) throw new AppError(`The page must be one of: ${PAGE_SLUGS.join(', ')}`,400);
    const myPage=await Page.findOne({slug})||new Page({slug});
    sendRes(res,200,'Page saved',await myPage.set(req.body).save());
});

const deletePage=catchAsync(async(req,res)=>{
    const myPage=await Page.findOne({slug:req.params.slug});
    if(!myPage) throw new AppError('This page was not found',404);
    await myPage.softDelete();
    sendRes(res,200,'Page deleted');
});

module.exports={listPages,getPage,savePage,deletePage};
