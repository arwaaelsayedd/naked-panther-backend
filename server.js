const app=require('./src/app');
const myEnv=require('./src/config/env');
const myLogger=require('./src/config/logger');
const {connectDb}=require('./src/config/db');

const start=async _=>{
    await connectDb();
    app.listen(myEnv.port,(myError)=>{
        if(myError) throw myError;
        myLogger.info(`API is running on http://localhost:${myEnv.port}/api/v1`);
    });
};

process.on('unhandledRejection',(myError)=>{
    myLogger.error(myError);
    process.exit(1);
});

start().catch((myError)=>{
    myLogger.error(myError);
    process.exit(1);
});
