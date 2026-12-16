const path=require('path');
require('dotenv').config({path:path.join(__dirname,'../../.env'),quiet:true});

const myRequired=['MONGO_URI','JWT_SECRET'];
const myMissing=myRequired.filter((myKey)=>!process.env[myKey]);
if(myMissing.length) throw new Error(`Missing in .env: ${myMissing.join(', ')}. Copy .env.example to .env first.`);
if(process.env.JWT_SECRET.length<32) throw new Error('JWT_SECRET must be 32 characters or more.');
if(process.env.NODE_ENV==='production'&&process.env.JWT_SECRET.startsWith('change-me')) throw new Error('Change JWT_SECRET before going to production.');

module.exports={
    nodeEnv:process.env.NODE_ENV||'development',
    isProduction:process.env.NODE_ENV==='production',
    port:Number(process.env.PORT)||3000,
    mongoUri:process.env.MONGO_URI,
    jwtSecret:process.env.JWT_SECRET,
    jwtExpiresIn:process.env.JWT_EXPIRES_IN||'7d',
    corsOrigins:(process.env.CORS_ORIGINS||'http://localhost:4200').split(',').map((myOrigin)=>myOrigin.trim()).filter(Boolean),
    trustProxy:Number(process.env.TRUST_PROXY)||0,
    storeTimezone:process.env.STORE_TIMEZONE||'Africa/Cairo',
    authLimitMax:Number(process.env.AUTH_LIMIT_MAX)||20,
    contactLimitMax:Number(process.env.CONTACT_LIMIT_MAX)||5,
    admin:{
        name:process.env.ADMIN_NAME||'Store Admin',
        email:process.env.ADMIN_EMAIL,
        password:process.env.ADMIN_PASSWORD
    }
};
