const mongoose=require('mongoose');
const softDelete=require('../utils/softDelete.plugin');

const subCategorySchema=new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    slug:{type:String,required:true},
    category:{type:mongoose.Schema.Types.ObjectId,ref:'Category',required:true},
    image:{type:String,default:''},
    isAvailable:{type:Boolean,default:true}
},{timestamps:true});

subCategorySchema.plugin(softDelete);
// Men and Women can both have "Jackets", but not twice in the same category
subCategorySchema.index({category:1,slug:1},{unique:true,partialFilterExpression:{isDeleted:false}});

module.exports=mongoose.model('SubCategory',subCategorySchema);
