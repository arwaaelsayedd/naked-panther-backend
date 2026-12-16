const mongoose=require('mongoose');
const myEnv=require('./env');
const myLogger=require('./logger');

mongoose.set('strictQuery',true);
// These fields never leave the API.
mongoose.set('toJSON',{
    versionKey:false,
    transform:(_myDoc,myJson)=>{
        delete myJson.isDeleted;
        delete myJson.deletedAt;
        delete myJson.password;
        return myJson;
    }
});

const connectDb=async _=>{
    try{
        await mongoose.connect(myEnv.mongoUri,{serverSelectionTimeoutMS:8000});
    }catch(myError){
        if(myError.name!=='MongooseServerSelectionError') throw myError;
        throw new Error('Can not reach MongoDB. Check that it is running, that MONGO_URI is right, and that it is a replica set. See step 1 in README.md.',{cause:myError});
    }
    // Wait for the unique indexes, they stop duplicate emails and slugs.
    require('../models');
    await Promise.all(Object.values(mongoose.models).map((myModel)=>myModel.init()));
    const myHello=await mongoose.connection.db.admin().command({hello:1});
    if(!myHello.setName&&myHello.msg!=='isdbgrid') myLogger.warn('MongoDB is not a replica set, so placing orders will fail. See README.md.');
    myLogger.info('MongoDB is connected');
};

module.exports={connectDb};
