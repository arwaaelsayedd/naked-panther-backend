const mongoose=require('mongoose');
const softDelete=require('../utils/softDelete.plugin');
const {SEASONS}=require('../utils/constants');

const productSchema=new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    desc:{type:String,required:true,trim:true},
    price:{type:Number,required:true,min:0},
    stock:{type:Number,required:true,min:0,validate:{validator:Number.isInteger,message:'stock must be a whole number'}},
    slug:{type:String,required:true},
    image:{type:String,required:true},
    category:{type:mongoose.Schema.Types.ObjectId,ref:'Category',required:true},
    subCategory:{type:mongoose.Schema.Types.ObjectId,ref:'SubCategory',required:true},
    season:{type:String,enum:SEASONS,default:'all'},
    isAvailable:{type:Boolean,default:true},
    newArrival:{type:Boolean,default:false},
    bestSeller:{type:Boolean,default:false}
},{timestamps:true});

productSchema.plugin(softDelete);
productSchema.index({slug:1},{unique:true,partialFilterExpression:{isDeleted:false}});
productSchema.index({category:1,subCategory:1,createdAt:-1});

module.exports=mongoose.model('Product',productSchema);
