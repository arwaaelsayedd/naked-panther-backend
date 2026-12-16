const mongoose=require('mongoose');

// There is only one document in this collection
const aboutSchema=new mongoose.Schema({
    title:{type:String,trim:true,default:'About us'},
    description:{type:String,trim:true,default:''},
    stats:[new mongoose.Schema({
        label:{type:String,required:true,trim:true},
        value:{type:String,required:true,trim:true}
    },{_id:false})]
},{timestamps:true});

module.exports=mongoose.model('About',aboutSchema);
