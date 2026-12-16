const Category=require('../models/category.model');
const SubCategory=require('../models/subCategory.model');
const {LOW_STOCK}=require('./constants');

// A product is on sale when it, its category and its subcategory are all available.
const getVisibleFilter=async(mySession=null)=>{
    const myCategories=await Category.distinct('_id',{isAvailable:false}).session(mySession);
    const mySubCategories=await SubCategory.distinct('_id',{isAvailable:false}).session(mySession);
    return {isAvailable:true,category:{$nin:myCategories},subCategory:{$nin:mySubCategories}};
};

// Shoppers see the stock number only when it is low. Admins see everything.
const presentProduct=(myProduct,isAdmin=false)=>{
    const myData=myProduct.toJSON();
    myData.outOfStock=myProduct.stock<=0;
    if(!isAdmin&&myProduct.stock>LOW_STOCK) delete myData.stock;
    return myData;
};

const roundMoney=(myNumber)=>Math.round((myNumber+Number.EPSILON)*100)/100;

module.exports={getVisibleFilter,presentProduct,roundMoney};
