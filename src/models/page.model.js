const mongoose=require('mongoose');
const softDelete=require('../utils/softDelete.plugin');
const {PAGE_SLUGS}=require('../utils/constants');

const pageSchema=new mongoose.Schema({
    slug:{type:String,required:true,enum:PAGE_SLUGS},
    title:{type:String,required:true,trim:true},
    content:{type:String,required:true,trim:true}
},{timestamps:true});

pageSchema.plugin(softDelete);
pageSchema.index({slug:1},{unique:true,partialFilterExpression:{isDeleted:false}});

module.exports=mongoose.model('Page',pageSchema);
