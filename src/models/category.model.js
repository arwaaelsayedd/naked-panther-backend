const mongoose=require('mongoose');
const softDelete=require('../utils/softDelete.plugin');

const categorySchema=new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    slug:{type:String,required:true},
    image:{type:String,default:''},
    isAvailable:{type:Boolean,default:true}
},{timestamps:true});

categorySchema.plugin(softDelete);
categorySchema.index({slug:1},{unique:true,partialFilterExpression:{isDeleted:false}});

module.exports=mongoose.model('Category',categorySchema);
