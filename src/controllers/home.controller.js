const Home=require('../models/home.model');
const Product=require('../models/product.model');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const {getVisibleFilter,presentProduct}=require('../utils/product');

const myPopulate=[{path:'category',select:'name slug'},{path:'subCategory',select:'name slug'}];

const getHome=catchAsync(async(req,res)=>{
    const myVisible=await getVisibleFilter();
    const findEight=(myFilter)=>Product.find({...myVisible,...myFilter}).sort({createdAt:-1,_id:-1}).limit(8).populate(myPopulate);
    const [myHome,myNew,myBest]=await Promise.all([Home.findOne(),findEight({newArrival:true}),findEight({bestSeller:true})]);
    const isAdmin=req.user?.role==='admin';
    sendRes(res,200,'Home',{
        content:myHome||new Home(),
        newArrivals:myNew.map((myProduct)=>presentProduct(myProduct,isAdmin)),
        bestSellers:myBest.map((myProduct)=>presentProduct(myProduct,isAdmin))
    });
});

const saveHome=catchAsync(async(req,res)=>{
    const myHome=await Home.findOne()||new Home();
    sendRes(res,200,'Home page saved',await myHome.set(req.body).save());
});

module.exports={getHome,saveHome};
