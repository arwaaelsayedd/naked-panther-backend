const Faq=require('../models/faq.model');
const myCache=require('../config/cache');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');

const myKey='faqs';

const listFaqs=catchAsync(async(_req,res)=>{
    let myFaqs=myCache.get(myKey);
    if(!myFaqs){
        myFaqs=(await Faq.find().sort({order:1,createdAt:1})).map((myFaq)=>JSON.parse(JSON.stringify(myFaq)));
        myCache.set(myKey,myFaqs);
    }
    sendRes(res,200,'Questions',myFaqs);
});

const addFaq=catchAsync(async(req,res)=>{
    const myFaq=await Faq.create(req.body);
    myCache.del(myKey);
    sendRes(res,201,'Question added',myFaq);
});

const findOrFail=async(myId)=>{
    const myFaq=await Faq.findById(myId);
    if(!myFaq) throw new AppError('This question was not found',404);
    return myFaq;
};

const updateFaq=catchAsync(async(req,res)=>{
    const myFaq=await findOrFail(req.params.id);
    await myFaq.set(req.body).save();
    myCache.del(myKey);
    sendRes(res,200,'Question updated',myFaq);
});

const deleteFaq=catchAsync(async(req,res)=>{
    await (await findOrFail(req.params.id)).softDelete();
    myCache.del(myKey);
    sendRes(res,200,'Question deleted');
});

module.exports={listFaqs,addFaq,updateFaq,deleteFaq};
