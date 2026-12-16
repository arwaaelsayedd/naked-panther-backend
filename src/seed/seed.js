// npm run seed        adds only what is missing, so it is safe to run again
// npm run seed:fresh  deletes EVERYTHING first (users and orders too), then seeds
const fs=require('fs/promises');
const path=require('path');
const mongoose=require('mongoose');
const myEnv=require('../config/env');
const myLogger=require('../config/logger');
const {connectDb}=require('../config/db');
const {User,Category,SubCategory,Product,Faq,Page,Home,About,Setting}=require('../models');
const {makeSlug}=require('../utils/slug');
const {myUploadsDir}=require('../utils/image');
const {myCategories,myProducts,myFaqs,myPages,myHome,myAbout,mySocialLinks}=require('./data');

const isFresh=process.argv.includes('--fresh');

const copyImage=async(myName)=>{
    await fs.mkdir(myUploadsDir,{recursive:true});
    await fs.copyFile(path.join(__dirname,'images',myName),path.join(myUploadsDir,`seed-${myName}`));
    return `/uploads/seed-${myName}`;
};

// Finds the document, or makes it when it is missing
const ensure=async(myModel,myFilter,myData)=>await myModel.findOne(myFilter)||myModel.create({...myFilter,...myData});

const seed=async _=>{
    const {name,email,password}=myEnv.admin;
    if(!email||!password) throw new Error('Add ADMIN_EMAIL and ADMIN_PASSWORD to .env first.');
    if(isFresh&&myEnv.isProduction) throw new Error('seed:fresh deletes everything, so it does not run in production.');
    await connectDb();

    if(isFresh){
        for(const myModel of Object.values(mongoose.models)) await myModel.collection.deleteMany({});
        myLogger.info('Old data is deleted');
    }

    if(!await User.exists({email:email.toLowerCase()})) await User.create({name,email,password,role:'admin'});

    const mySubIds=new Map();
    for(const myItem of myCategories){
        const myCategory=await ensure(Category,{slug:makeSlug(myItem.name)},{name:myItem.name,image:await copyImage(myItem.image)});
        for(const mySubName of myItem.subCategories){
            const mySub=await ensure(SubCategory,{slug:makeSlug(mySubName),category:myCategory._id},{name:mySubName});
            mySubIds.set(`${myItem.name}/${mySubName}`,mySub);
        }
    }

    for(const [name,category,subCategory,price,stock,season,newArrival,bestSeller,desc] of myProducts){
        const slug=makeSlug(name);
        const mySub=mySubIds.get(`${category}/${subCategory}`);
        await ensure(Product,{slug},{
            name,desc,price,stock,season,newArrival,bestSeller,
            image:await copyImage(`${slug}.webp`),category:mySub.category,subCategory:mySub._id
        });
    }

    for(const [i,[question,answer]] of myFaqs.entries()) await ensure(Faq,{question},{answer,order:i+1});
    for(const [slug,title,content] of myPages) await ensure(Page,{slug},{title,content});
    if(!await Home.exists({})) await Home.create(myHome);
    if(!await About.exists({})) await About.create(myAbout);
    if(!await Setting.exists({})) await Setting.create({socialLinks:mySocialLinks});

    myLogger.info(`Seed is done. Admin email: ${email}`);
};

seed()
    .catch((myError)=>{
        myLogger.error(myError);
        process.exitCode=1;
    })
    .finally(_=>mongoose.disconnect());
