const mongoose=require('mongoose');
const softDelete=require('../utils/softDelete.plugin');
const {TESTIMONIAL_STATUSES}=require('../utils/constants');

const testimonialSchema=new mongoose.Schema({
    product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true},
    user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    rank:{type:Number,required:true,min:1,max:5},
    message:{type:String,required:true,trim:true},
    status:{type:String,enum:TESTIMONIAL_STATUSES,default:'pending'}
},{timestamps:true});

testimonialSchema.plugin(softDelete);
testimonialSchema.index({product:1,status:1,createdAt:-1});

module.exports=mongoose.model('Testimonial',testimonialSchema);
