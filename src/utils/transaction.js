const mongoose=require('mongoose');

// Runs myFn inside a transaction. If anything throws, nothing is saved.
module.exports=async(myFn)=>{
    const mySession=await mongoose.startSession();
    try{
        return await mySession.withTransaction(_=>myFn(mySession));
    }finally{
        await mySession.endSession();
    }
};
