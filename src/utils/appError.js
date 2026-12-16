const myErrorNames={
    400:'Bad Request',401:'Unauthorized',403:'Forbidden',404:'Not Found',
    409:'Conflict',429:'Too Many Requests',500:'Internal Server Error'
};

class AppError extends Error{
    constructor(message,status=500,details){
        super(message);
        this.status=status;
        this.error=myErrorNames[status]||'Error';
        this.details=details;
        this.isOperational=true;
        Error.captureStackTrace(this,this.constructor);
    }
}

module.exports=AppError;
