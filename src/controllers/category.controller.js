const Category=require('../models/category.model');
const SubCategory=require('../models/subCategory.model');
const Product=require('../models/product.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const runInTransaction=require('../utils/transaction');
const {makeSlug}=require('../utils/slug');
const {saveWithImage}=require('../utils/image');

const isAdmin=(req)=>req.user?.role==='admin';

// Shoppers get available categories. Admins can add ?all=true to get the rest too.
const listCategories=catchAsync(async(req,res)=>{
    const myFilter=isAdmin(req)&&req.myQuery.all?{}:{isAvailable:true};
    sendRes(res,200,'Categories',await Category.find(myFilter).sort({name:1}));
});

// One category with its subcategories
const getCategory=catchAsync(async(req,res)=>{
    const myCategory=await Category.findOne({slug:req.params.slug,isAvailable:true});
    if(!myCategory) throw new AppError('This category was not found',404);
    const mySubCategories=await SubCategory.find({category:myCategory._id,isAvailable:true}).sort({name:1});
    sendRes(res,200,'Category',{...myCategory.toJSON(),subCategories:mySubCategories});
});

const addCategory=catchAsync(async(req,res)=>{
    const slug=makeSlug(req.body.name);
    if(await Category.exists({slug})) throw new AppError('A category with this name already exists',409);
    sendRes(res,201,'Category added',await saveWithImage(new Category({...req.body,slug}),req.file));
});

const updateCategory=catchAsync(async(req,res)=>{
    const myCategory=await Category.findById(req.params.id);
    if(!myCategory) throw new AppError('This category was not found',404);
    myCategory.set(req.body);
    if(myCategory.isModified('name')){
        myCategory.slug=makeSlug(myCategory.name);
        if(await Category.exists({slug:myCategory.slug,_id:{$ne:myCategory._id}})) throw new AppError('A category with this name already exists',409);
    }
    sendRes(res,200,'Category updated',await saveWithImage(myCategory,req.file));
});

const deleteCategory=catchAsync(async(req,res)=>{
    await runInTransaction(async(mySession)=>{
        const myCategory=await Category.findById(req.params.id).session(mySession);
        if(!myCategory) throw new AppError('This category was not found',404);
        await myCategory.softDelete({session:mySession});
        await SubCategory.softDeleteMany({category:myCategory._id},{session:mySession});
        await Product.softDeleteMany({category:myCategory._id},{session:mySession});
    });
    sendRes(res,200,'Category deleted with its subcategories and products');
});

module.exports={listCategories,getCategory,addCategory,updateCategory,deleteCategory};
