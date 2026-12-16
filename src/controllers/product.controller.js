const {isValidObjectId}=require('mongoose');
const Category=require('../models/category.model');
const SubCategory=require('../models/subCategory.model');
const Product=require('../models/product.model');
const Testimonial=require('../models/testimonial.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const paginate=require('../utils/paginate');
const escapeRegex=require('../utils/escapeRegex');
const {makeSlug,makeUniqueSlug}=require('../utils/slug');
const {saveWithImage}=require('../utils/image');
const {getVisibleFilter,presentProduct}=require('../utils/product');

const myPopulate=[{path:'category',select:'name slug'},{path:'subCategory',select:'name slug'}];
const mySorts={newest:{createdAt:-1,_id:-1},price_asc:{price:1,_id:1},price_desc:{price:-1,_id:1}};
const isAdmin=(req)=>req.user?.role==='admin';

// Accepts an id or a slug and returns the matching ids
const findIds=(myModel,myValue)=>myModel.distinct('_id',isValidObjectId(myValue)&&myValue.length===24?{_id:myValue}:{slug:myValue});

const listProducts=catchAsync(async(req,res)=>{
    const {page,limit,category,subCategory,season,newArrival,bestSeller,search,sort,all}=req.myQuery;
    const myFilters=[];
    if(!(all&&isAdmin(req))) myFilters.push(await getVisibleFilter());
    if(category) myFilters.push({category:{$in:await findIds(Category,category)}});
    if(subCategory) myFilters.push({subCategory:{$in:await findIds(SubCategory,subCategory)}});
    if(season) myFilters.push({season});
    if(newArrival!==undefined) myFilters.push({newArrival});
    if(bestSeller!==undefined) myFilters.push({bestSeller});
    if(search) myFilters.push({name:new RegExp(escapeRegex(search),'i')});
    const myPage=await paginate(Product,myFilters.length?{$and:myFilters}:{},{page,limit,sort:mySorts[sort],populate:myPopulate});
    myPage.items=myPage.items.map((myProduct)=>presentProduct(myProduct,isAdmin(req)));
    sendRes(res,200,'Products',myPage);
});

const findBySlug=async(mySlug)=>{
    const myVisible=await getVisibleFilter();
    const myProduct=await Product.findOne({$and:[{slug:mySlug},myVisible]}).populate(myPopulate);
    if(!myProduct) throw new AppError('This product was not found',404);
    return {myProduct,myVisible};
};

const getProduct=catchAsync(async(req,res)=>{
    const {myProduct}=await findBySlug(req.params.slug);
    const [myRating]=await Testimonial.aggregate([
        {$match:{product:myProduct._id,status:'accepted'}},
        {$group:{_id:null,average:{$avg:'$rank'},count:{$sum:1}}}
    ]);
    sendRes(res,200,'Product',{
        ...presentProduct(myProduct,isAdmin(req)),
        rating:{average:Math.round((myRating?.average||0)*10)/10,count:myRating?.count||0}
    });
});

const getRelated=catchAsync(async(req,res)=>{
    const {myProduct,myVisible}=await findBySlug(req.params.slug);
    const myProducts=await Product.find({$and:[{subCategory:myProduct.subCategory._id,_id:{$ne:myProduct._id}},myVisible]})
        .sort(mySorts.newest).limit(4).populate(myPopulate);
    sendRes(res,200,'Related products',myProducts.map((myItem)=>presentProduct(myItem,isAdmin(req))));
});

const checkCategories=async(myCategoryId,mySubCategoryId)=>{
    if(!await Category.exists({_id:myCategoryId})) throw new AppError('This category was not found',400);
    if(!await SubCategory.exists({_id:mySubCategoryId,category:myCategoryId})) throw new AppError('This subcategory does not belong to the category',400);
};

const checkSlug=async(mySlug,myId)=>{
    if(await Product.exists({slug:mySlug,_id:{$ne:myId}})) throw new AppError('This slug is already used',409);
    return mySlug;
};

const addProduct=catchAsync(async(req,res)=>{
    if(!req.file) throw new AppError('Some fields are not valid',400,[{field:'image',message:'image is required'}]);
    const {slug,...myBody}=req.body;
    await checkCategories(myBody.category,myBody.subCategory);
    const myProduct=new Product(myBody);
    myProduct.slug=slug?await checkSlug(makeSlug(slug)):await makeUniqueSlug(Product,myBody.name);
    await saveWithImage(myProduct,req.file);
    sendRes(res,201,'Product added',presentProduct(await myProduct.populate(myPopulate),true));
});

const updateProduct=catchAsync(async(req,res)=>{
    const myProduct=await Product.findById(req.params.id);
    if(!myProduct) throw new AppError('This product was not found',404);
    const {slug,...myBody}=req.body;
    myProduct.set(myBody);
    if(slug) myProduct.slug=await checkSlug(makeSlug(slug),myProduct._id);
    if(myBody.category||myBody.subCategory) await checkCategories(myProduct.category,myProduct.subCategory);
    await saveWithImage(myProduct,req.file);
    sendRes(res,200,'Product updated',presentProduct(await myProduct.populate(myPopulate),true));
});

const deleteProduct=catchAsync(async(req,res)=>{
    const myProduct=await Product.findById(req.params.id);
    if(!myProduct) throw new AppError('This product was not found',404);
    await myProduct.softDelete();
    sendRes(res,200,'Product deleted');
});

module.exports={listProducts,getProduct,getRelated,addProduct,updateProduct,deleteProduct};
