const Setting=require('../models/setting.model');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');

// The public gets only the active links
const getSettings=catchAsync(async(req,res)=>{
    const mySettings=(await Setting.findOne()||new Setting()).toJSON();
    if(req.user?.role!=='admin') mySettings.socialLinks=mySettings.socialLinks.filter((myLink)=>myLink.isActive);
    sendRes(res,200,'Settings',mySettings);
});

const saveSettings=catchAsync(async(req,res)=>{
    const mySettings=await Setting.findOne()||new Setting();
    sendRes(res,200,'Settings saved',await mySettings.set(req.body).save());
});

module.exports={getSettings,saveSettings};
