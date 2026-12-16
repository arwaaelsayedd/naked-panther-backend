module.exports=(myFn)=>(req,res,next)=>Promise.resolve().then(_=>myFn(req,res,next)).catch(next);
