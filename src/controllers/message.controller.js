const Message=require('../models/message.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const paginate=require('../utils/paginate');

const sendMessage=catchAsync(async(req,res)=>{
    await Message.create(req.body);
    sendRes(res,201,'Your message is sent. We will reply by email');
});

const listMessages=catchAsync(async(req,res)=>{
    const {page,limit,isSeen}=req.myQuery;
    sendRes(res,200,'Messages',await paginate(Message,isSeen===undefined?{}:{isSeen},{page,limit}));
});

const findOrFail=async(myId)=>{
    const myMessage=await Message.findById(myId);
    if(!myMessage) throw new AppError('This message was not found',404);
    return myMessage;
};

const getMessage=catchAsync(async(req,res)=>sendRes(res,200,'Message',await findOrFail(req.params.id)));

const setSeen=catchAsync(async(req,res)=>{
    const myMessage=await findOrFail(req.params.id);
    myMessage.isSeen=req.body.isSeen;
    sendRes(res,200,req.body.isSeen?'Marked as read':'Marked as unread',await myMessage.save());
});

const deleteMessage=catchAsync(async(req,res)=>{
    await (await findOrFail(req.params.id)).softDelete();
    sendRes(res,200,'Message deleted');
});

module.exports={sendMessage,listMessages,getMessage,setSeen,deleteMessage};
