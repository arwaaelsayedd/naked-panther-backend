const express=require('express');
const helmet=require('helmet');
const cors=require('cors');
const myEnv=require('./config/env');
const myRoutes=require('./routes');
const logRequest=require('./middlewares/requestLog.middleware');
const {notFound,errorHandler}=require('./middlewares/error.middleware');
const {myUploadsDir}=require('./utils/image');

const app=express();

app.set('trust proxy',myEnv.trustProxy);
// The frontend runs on another address, so it must be allowed to show our images
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin:myEnv.corsOrigins}));
app.use(logRequest);
app.use('/uploads',express.static(myUploadsDir,{maxAge:'30d',index:false}));
app.use(express.json({limit:'200kb'}));

app.use('/api/v1',myRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports=app;
