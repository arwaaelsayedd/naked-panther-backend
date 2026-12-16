// npm run db     starts only the database
// npm run local  starts the database, adds the sample data if it is missing, then starts the API
//
// This is a separate MongoDB for this project only, with transactions switched on.
// It needs no administrator rights and does not touch the MongoDB you already have.
// The data is saved in backend/mongo-data. Keep this terminal open while you work.
const fs=require('fs');
const path=require('path');
const {spawn}=require('child_process');
const {MongoClient}=require('mongoose').mongo;

const myPort=27018;
const myHost=`127.0.0.1:${myPort}`;
const myDataDir=path.join(__dirname,'../mongo-data');
const myLogFile=path.join(myDataDir,'mongod.log');
const myUri=`mongodb://${myHost}/naked-panther?replicaSet=rs0`;
const isLocal=process.argv.includes('--run');
const myServerDir='C:\\Program Files\\MongoDB\\Server';

// Uses MONGOD_PATH if you set it, then the newest version on Windows, then "mongod" from the PATH
const findMongod=_=>{
    if(process.env.MONGOD_PATH) return process.env.MONGOD_PATH;
    if(!fs.existsSync(myServerDir)) return 'mongod';
    const myVersions=fs.readdirSync(myServerDir).sort((a,b)=>parseFloat(b)-parseFloat(a));
    return myVersions.map((myVersion)=>path.join(myServerDir,myVersion,'bin','mongod.exe')).find((myFile)=>fs.existsSync(myFile))||'mongod';
};

const wait=(ms)=>new Promise((resolve)=>setTimeout(resolve,ms));

// Switches the replica set on (only the first time) and waits until it is ready
const prepare=async _=>{
    const myClient=new MongoClient(`mongodb://${myHost}/?directConnection=true`,{serverSelectionTimeoutMS:30000});
    try{
        await myClient.connect();
        const myAdmin=myClient.db('admin');
        try{
            await myAdmin.command({replSetGetStatus:1});
        }catch(myError){
            // 94 = it was never switched on
            if(myError.code!==94) throw myError;
            await myAdmin.command({replSetInitiate:{_id:'rs0',members:[{_id:0,host:myHost}]}});
        }
        for(let i=0;i<60;i++){
            if((await myAdmin.command({hello:1})).isWritablePrimary) return;
            await wait(500);
        }
        throw new Error('The database did not become ready in 30 seconds');
    }finally{
        await myClient.close();
    }
};

fs.mkdirSync(myDataDir,{recursive:true});
const myMongod=spawn(findMongod(),[
    '--replSet','rs0','--port',String(myPort),'--bind_ip','127.0.0.1',
    '--dbpath',myDataDir,'--logpath',myLogFile,'--logappend'
],{stdio:'ignore'});
let isStopping=false;

// Runs a file of this project with the address of this database
const run=(myFile,...myArgs)=>new Promise((resolve,reject)=>{
    const myChild=spawn(process.execPath,[myFile,...myArgs],{
        cwd:path.join(__dirname,'..'),stdio:'inherit',env:{...process.env,MONGO_URI:myUri}
    });
    myChild.on('error',reject);
    myChild.on('exit',(myCode)=>myCode?reject(new Error(`${path.basename(myFile)} stopped with code ${myCode}`)):resolve());
});

const stop=(myText)=>{
    if(isStopping) return;
    isStopping=true;
    console.error(myText);
    process.exitCode=1;
    myMongod.kill();
};

myMongod.on('error',(myError)=>stop(`MongoDB could not start: ${myError.message}`));
myMongod.on('exit',(myCode)=>{
    if(isStopping) return;
    isStopping=true;
    console.error(`MongoDB stopped (code ${myCode}). Is "npm run db" already open in another terminal? Details: ${myLogFile}`);
    process.exit(1);
});
// On Windows, Ctrl+C reaches MongoDB by itself, so we only wait for it to close safely
process.on('SIGINT',_=>{
    isStopping=true;
    console.log('\nClosing the database...');
    myMongod.once('exit',_=>process.exit(0));
    if(process.platform!=='win32') myMongod.kill('SIGINT');
});

console.log('Starting the database...');
prepare()
    .then(async _=>{
        console.log('The database is ready.');
        if(!isLocal) return console.log(`MONGO_URI=${myUri}\nKeep this terminal open. Press Ctrl+C to stop.`);
        await run('src/seed/seed.js');
        await run(require.resolve('nodemon/bin/nodemon.js'),'server.js');
    })
    .catch((myError)=>stop(`It stopped: ${myError.message}\nDatabase details: ${myLogFile}`));
