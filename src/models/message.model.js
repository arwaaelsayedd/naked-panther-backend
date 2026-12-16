const mongoose=require('mongoose');
const softDelete=require('../utils/softDelete.plugin');

const messageSchema=new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,trim:true,lowercase:true},
    subject:{type:String,trim:true,default:''},
    message:{type:String,required:true,trim:true},
    isSeen:{type:Boolean,default:false}
},{timestamps:true});

messageSchema.plugin(softDelete);
messageSchema.index({isSeen:1,createdAt:-1});

module.exports=mongoose.model('Message',messageSchema);
