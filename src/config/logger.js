const path=require('path');
const winston=require('winston');

const mySecretKeys=/^(password|token|authorization|jwt|secret|cookie)$/i;

// Hides secret values, even if somebody passes them to the logger by mistake.
const hideSecrets=winston.format((myInfo)=>{
    for(const myKey of Object.keys(myInfo)) if(mySecretKeys.test(myKey)) myInfo[myKey]='[hidden]';
    return myInfo;
});

const printLine=winston.format.printf(({timestamp,level,message,stack})=>`${timestamp} ${level}: ${stack||message}`);

module.exports=winston.createLogger({
    level:process.env.NODE_ENV==='production'?'info':'debug',
    format:winston.format.combine(winston.format.errors({stack:true}),hideSecrets(),winston.format.timestamp({format:'YYYY-MM-DD HH:mm:ss'})),
    transports:[
        new winston.transports.Console({format:winston.format.combine(winston.format.colorize(),printLine)}),
        new winston.transports.File({
            filename:path.join(__dirname,'../../logs/error.log'),
            level:'error',maxsize:2*1024*1024,maxFiles:3,
            format:winston.format.combine(winston.format.uncolorize(),printLine)
        })
    ]
});
