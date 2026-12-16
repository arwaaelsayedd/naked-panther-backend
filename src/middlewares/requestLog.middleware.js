const myLogger=require('../config/logger');

// Logs the method, path, status and time. Never headers, queries or bodies.
module.exports=(req,res,next)=>{
    const myStart=Date.now();
    const myPath=req.path;
    res.on('finish',_=>myLogger.info(`${req.method} ${myPath} ${res.statusCode} ${Date.now()-myStart}ms`));
    next();
};
