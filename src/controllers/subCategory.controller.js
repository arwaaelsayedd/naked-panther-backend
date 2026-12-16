const Category=require('../models/category.model');
const SubCategory=require('../models/subCategory.model');
const Product=require('../models/product.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const runInTransaction=require('../utils/transaction');
const {makeSlug}=require('../utils/slug');
const {saveWithImage}=require('../utils/image');

const myPopulate={path:'category',select:'name slug'};

const checkCategory=async(myId)=>{
    if(!await Category.exists({_id:myId})) throw new AppError('This category was not found',400);
};

const checkName=async(mySubCategory)=>{
    const {slug,category,_id}=mySubCategory;
    if(await SubCategory.exists({slug,category,_id:{$ne:_id}})) throw new AppError('This category already has a subcategory with this name',409);
};

const listSubCategories=catchAsync(async(req,res)=>{
    const {all,category}=req.myQuery;
    const myFilter={};
    if(category) myFilter.category=category;
    if(!(all&&req.user?.role==='admin')){
        myFilter.isAvailable=true;
        const myHidden=await Category.distinct('_id',{isAvailable:false});
        if(category&&myHidden.some((myId)=>myId.equals(category))) return sendRes(res,200,'Subcategories',[]);
        if(!category) myFilter.category={$nin:myHidden};
    }
    sendRes(res,200,'Subcategories',await SubCategory.find(myFilter).sort({name:1}).populate(myPopulate));
});

const addSubCategory=catchAsync(async(req,res)=>{
    await checkCategory(req.body.category);
    const mySubCategory=new SubCategory({...req.body,slug:makeSlug(req.body.name)});
    await checkName(mySubCategory);
    await saveWithImage(mySubCategory,req.file);
    sendRes(res,201,'Subcategory added',await mySubCategory.populate(myPopulate));
});

const updateSubCategory=catchAsync(async(req,res)=>{
    const mySubCategory=await SubCategory.findById(req.params.id);
    if(!mySubCategory) throw new AppError('This subcategory was not found',404);
    if(req.body.category) await checkCategory(req.body.category);
    mySubCategory.set(req.body);
    if(mySubCategory.isModified('name')) mySubCategory.slug=makeSlug(mySubCategory.name);
    const isMoved=mySubCategory.isModified('category');
    await checkName(mySubCategory);
    await saveWithImage(mySubCategory,req.file);
    // Its products move to the new category with it
    if(isMoved) await Product.updateMany({subCategory:mySubCategory._id},{$set:{category:mySubCategory.category}});
    sendRes(res,200,'Subcategory updated',await mySubCategory.populate(myPopulate));
});

const deleteSubCategory=catchAsync(async(req,res)=>{
    await runInTransaction(async(mySession)=>{
        const mySubCategory=await SubCategory.findById(req.params.id).session(mySession);
        if(!mySubCategory) throw new AppError('This subcategory was not found',404);
        await mySubCategory.softDelete({session:mySession});
        await Product.softDeleteMany({subCategory:mySubCategory._id},{session:mySession});
    });
    sendRes(res,200,'Subcategory deleted with its products');
});

module.exports={listSubCategories,addSubCategory,updateSubCategory,deleteSubCategory};
