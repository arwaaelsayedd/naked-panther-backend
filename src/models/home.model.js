const mongoose=require('mongoose');

// There is only one document in this collection
const homeSchema=new mongoose.Schema({
    tag:{type:String,trim:true,default:'New season'},
    title:{type:String,trim:true,default:'Naked Panther'},
    subtitle:{type:String,trim:true,default:''}
},{timestamps:true});

module.exports=mongoose.model('Home',homeSchema);
