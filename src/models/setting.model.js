const mongoose=require('mongoose');
const {SOCIAL_PLATFORMS}=require('../utils/constants');

// There is only one document in this collection
const settingSchema=new mongoose.Schema({
    socialLinks:[new mongoose.Schema({
        platform:{type:String,required:true,enum:SOCIAL_PLATFORMS},
        url:{type:String,required:true,trim:true},
        isActive:{type:Boolean,default:true}
    },{_id:false})]
},{timestamps:true});

module.exports=mongoose.model('Setting',settingSchema);
