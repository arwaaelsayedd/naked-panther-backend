const mongoose=require('mongoose');
const {ORDER_STATUSES}=require('../utils/constants');

// Everything here is a copy, so old orders stay the same when a product changes.
const orderItemSchema=new mongoose.Schema({
    product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true},
    name:{type:String,required:true},
    image:{type:String,default:''},
    qty:{type:Number,required:true,min:1},
    price:{type:Number,required:true,min:0}
},{_id:false});

const orderSchema=new mongoose.Schema({
    orderNo:{type:String,required:true,unique:true},
    user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    items:{type:[orderItemSchema],required:true},
    addressText:{type:String,required:true},
    phone:{type:String,required:true},
    total:{type:Number,required:true,min:0},
    status:{type:String,enum:ORDER_STATUSES,default:'pending'}
},{timestamps:true});

orderSchema.index({user:1,createdAt:-1});
orderSchema.index({status:1,createdAt:-1});
orderSchema.index({createdAt:-1});

module.exports=mongoose.model('Order',orderSchema);
