const mongoose=require('mongoose');

const cartItemSchema=new mongoose.Schema({
    product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true},
    qty:{type:Number,required:true,min:1},
    priceAtAdd:{type:Number,required:true,min:0}
},{_id:false});

// optimisticConcurrency: two requests at the same time can not overwrite each other
const cartSchema=new mongoose.Schema({
    user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,unique:true},
    items:[cartItemSchema]
},{timestamps:true,optimisticConcurrency:true});

module.exports=mongoose.model('Cart',cartSchema);
