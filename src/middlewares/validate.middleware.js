const {isValidObjectId}=require('mongoose');
const AppError=require('../utils/appError');

const check=(mySchema,myValue)=>{
    const {error,value}=mySchema.validate(myValue??{},{abortEarly:false,stripUnknown:true,errors:{wrap:{label:false}}});
    if(error) throw new AppError('Some fields are not valid',400,error.details.map((myItem)=>({field:myItem.path.join('.'),message:myItem.message})));
    return value;
};

const validateBody=(mySchema)=>(req,_res,next)=>{
    req.body=check(mySchema,req.body);
    next();
};

// req.query is read only in Express 5, so the clean values go to req.myQuery
const validateQuery=(mySchema)=>(req,_res,next)=>{
    req.myQuery=check(mySchema,req.query);
    next();
};

// Use it like: router.param('id',validateId)
const validateId=(_req,_res,next,myId)=>
    next(isValidObjectId(myId)?undefined:new AppError('This id is not valid',400));

module.exports={validateBody,validateQuery,validateId};
