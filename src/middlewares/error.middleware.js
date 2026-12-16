const myLogger=require('../config/logger');
const myEnv=require('../config/env');
const AppError=require('../utils/appError');

const notFound=(req,_res,next)=>next(new AppError(`No route for ${req.method} ${req.path}`,404));

// Turns library errors into an AppError with a clear message
const toAppError=(myError)=>{
    if(myError instanceof AppError) return myError;
    if(myError.name==='CastError') return new AppError(`${myError.path} is not valid`,400);
    if(myError.name==='ValidationError') return new AppError('Some fields are not valid',400,
        Object.values(myError.errors).map((myItem)=>({field:myItem.path,message:myItem.message})));
    if(myError.name==='VersionError') return new AppError('This was changed by another request. Please try again',409);
    if(myError.name==='MulterError') return new AppError(myError.code==='LIMIT_FILE_SIZE'?'The image must be 2MB or less':myError.message,400);
    if(myError.code===11000) return new AppError(`This ${Object.keys(myError.keyPattern||{value:1}).pop()} is already used`,409);
    if(myError.type==='entity.parse.failed') return new AppError('The request body is not valid JSON',400);
    if(myError.status>=400&&myError.status<500) return new AppError(myError.message,myError.status);
    return null;
};

const errorHandler=(myError,req,res,next)=>{
    if(res.headersSent) return next(myError);
    const myAppError=toAppError(myError)||new AppError('Something went wrong on our side',500);
    if(myAppError.status>=500) myLogger.error(`${req.method} ${req.path}\n${myError.stack}`);
    res.status(myAppError.status).json({
        status:myAppError.status,
        message:myAppError.message,
        error:myAppError.error,
        ...(myAppError.details&&{details:myAppError.details}),
        ...(!myEnv.isProduction&&myAppError.status>=500&&{details:myError.message})
    });
};

module.exports={notFound,errorHandler};
