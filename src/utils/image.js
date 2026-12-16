const path=require('path');
const fs=require('fs/promises');
const crypto=require('crypto');
const AppError=require('./appError');

const myUploadsDir=path.join(__dirname,'../../uploads');

// Reads the first bytes of the file, because a file name or type can be faked.
const getExtension=(myBuffer)=>{
    if(myBuffer.subarray(0,3).equals(Buffer.from([0xff,0xd8,0xff]))) return 'jpg';
    if(myBuffer.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]))) return 'png';
    if(myBuffer.toString('latin1',0,4)==='RIFF'&&myBuffer.toString('latin1',8,12)==='WEBP') return 'webp';
    return null;
};

const saveImage=async(myFile)=>{
    const myExtension=getExtension(myFile.buffer);
    if(!myExtension) throw new AppError('The image must be a JPG, PNG or WEBP file',400);
    const myName=`${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${myExtension}`;
    await fs.mkdir(myUploadsDir,{recursive:true});
    await fs.writeFile(path.join(myUploadsDir,myName),myFile.buffer);
    return `/uploads/${myName}`;
};

const removeImage=async(myUrl)=>{
    if(myUrl) await fs.rm(path.join(myUploadsDir,path.basename(myUrl)),{force:true});
};

// Saves the uploaded image (if there is one), then the document.
// If the document is refused, the new image is removed again.
const saveWithImage=async(myDoc,myFile)=>{
    const myNewImage=myFile?await saveImage(myFile):null;
    if(myNewImage) myDoc.image=myNewImage;
    try{
        return await myDoc.save();
    }catch(myError){
        await removeImage(myNewImage);
        throw myError;
    }
};

module.exports={saveWithImage,myUploadsDir};
