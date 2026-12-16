const User=require('../models/user.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const paginate=require('../utils/paginate');
const escapeRegex=require('../utils/escapeRegex');

// ----- my addresses
const findAddress=(myUser,myId)=>{
    const myAddress=myUser.addresses.id(myId);
    if(!myAddress) throw new AppError('This address was not found',404);
    return myAddress;
};

const makeDefault=(myUser,myAddress)=>myUser.addresses.forEach((myItem)=>{myItem.isDefault=myItem===myAddress;});

const listAddresses=(req,res)=>sendRes(res,200,'Your addresses',req.user.addresses);

const addAddress=catchAsync(async(req,res)=>{
    const myUser=req.user;
    if(myUser.addresses.length>=10) throw new AppError('You can save 10 addresses at most',409);
    const isFirst=!myUser.addresses.length;
    myUser.addresses.push(req.body);
    const myAddress=myUser.addresses.at(-1);
    if(isFirst||req.body.isDefault) makeDefault(myUser,myAddress);
    await myUser.save();
    sendRes(res,201,'Address added',myUser.addresses);
});

const updateAddress=catchAsync(async(req,res)=>{
    const myAddress=findAddress(req.user,req.params.id);
    const {isDefault,...myChanges}=req.body;
    myAddress.set(myChanges);
    // One address is always the default, so it can be moved but not switched off
    if(isDefault) makeDefault(req.user,myAddress);
    await req.user.save();
    sendRes(res,200,'Address updated',req.user.addresses);
});

const deleteAddress=catchAsync(async(req,res)=>{
    const myAddress=findAddress(req.user,req.params.id);
    const wasDefault=myAddress.isDefault;
    myAddress.deleteOne();
    if(wasDefault&&req.user.addresses.length) req.user.addresses[0].isDefault=true;
    await req.user.save();
    sendRes(res,200,'Address deleted',req.user.addresses);
});

const setDefaultAddress=catchAsync(async(req,res)=>{
    makeDefault(req.user,findAddress(req.user,req.params.id));
    await req.user.save();
    sendRes(res,200,'Default address changed',req.user.addresses);
});

// ----- admin
const listUsers=catchAsync(async(req,res)=>{
    const {page,limit,search,role}=req.myQuery;
    const myFilter={};
    if(role) myFilter.role=role;
    if(search){
        const mySearch=new RegExp(escapeRegex(search),'i');
        myFilter.$or=[{name:mySearch},{email:mySearch}];
    }
    sendRes(res,200,'Users',await paginate(User,myFilter,{page,limit}));
});

const addUser=catchAsync(async(req,res)=>{
    if(await User.exists({email:req.body.email})) throw new AppError('This email is already used',409);
    sendRes(res,201,'User added',await User.create(req.body));
});

const deleteUser=catchAsync(async(req,res)=>{
    if(req.user.id===req.params.id) throw new AppError('You can not delete your own account',409);
    const myUser=await User.findById(req.params.id);
    if(!myUser) throw new AppError('This user was not found',404);
    await myUser.softDelete();
    sendRes(res,200,'User deleted');
});

module.exports={listAddresses,addAddress,updateAddress,deleteAddress,setDefaultAddress,listUsers,addUser,deleteUser};
