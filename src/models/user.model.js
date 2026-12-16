const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const softDelete=require('../utils/softDelete.plugin');
const {ROLES}=require('../utils/constants');

const addressSchema=new mongoose.Schema({
    label:{type:String,trim:true,default:'Home'},
    city:{type:String,required:true,trim:true},
    street:{type:String,required:true,trim:true},
    building:{type:String,required:true,trim:true},
    notes:{type:String,trim:true,default:''},
    phone:{type:String,required:true,trim:true},
    isDefault:{type:Boolean,default:false}
});

const userSchema=new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,trim:true,lowercase:true},
    password:{type:String,required:true,select:false},
    role:{type:String,enum:ROLES,default:'user'},
    addresses:[addressSchema]
},{timestamps:true});

userSchema.plugin(softDelete);
// A deleted user's email can be used again
userSchema.index({email:1},{unique:true,partialFilterExpression:{isDeleted:false}});

userSchema.pre('save',async function(){
    if(this.isModified('password')) this.password=await bcrypt.hash(this.password,12);
});

userSchema.methods.isPasswordCorrect=function(myPassword){
    return bcrypt.compare(myPassword,this.password);
};

module.exports=mongoose.model('User',userSchema);
