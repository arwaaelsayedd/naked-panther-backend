const multer=require('multer');
const AppError=require('../utils/appError');

// The file stays in memory until the rest of the body is validated.
const myUpload=multer({
    storage:multer.memoryStorage(),
    limits:{fileSize:2*1024*1024,files:1},
    fileFilter:(_req,myFile,cb)=>{
        if(['image/jpeg','image/png','image/webp'].includes(myFile.mimetype)) return cb(null,true);
        cb(new AppError('The image must be a JPG, PNG or WEBP file',400));
    }
});

module.exports=myUpload.single('image');
