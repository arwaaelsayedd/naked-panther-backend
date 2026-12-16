const Product=require('../models/product.model');
const Testimonial=require('../models/testimonial.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const paginate=require('../utils/paginate');

const addTestimonial=catchAsync(async(req,res)=>{
    const {product,rank,message}=req.body;
    if(!await Product.exists({_id:product})) throw new AppError('This product was not found',404);
    if(await Testimonial.exists({product,user:req.user._id,status:{$ne:'rejected'}})) throw new AppError('You already reviewed this product',409);
    const myTestimonial=await Testimonial.create({product,rank,message,user:req.user._id});
    sendRes(res,201,'Thank you. Your review will show after we check it',myTestimonial);
});

const listProductTestimonials=catchAsync(async(req,res)=>{
    const myPopulate=[{path:'user',select:'name'}];
    const myPage=await paginate(Testimonial,{product:req.params.productId,status:'accepted'},{...req.myQuery,populate:myPopulate});
    // The public sees only the name of the writer
    myPage.items=myPage.items.map(({id,rank,message,createdAt,user})=>({_id:id,rank,message,createdAt,userName:user?.name||'Former customer'}));
    sendRes(res,200,'Reviews',myPage);
});

const listTestimonials=catchAsync(async(req,res)=>{
    const {page,limit,status}=req.myQuery;
    const myPopulate=[{path:'user',select:'name email'},{path:'product',select:'name slug image'}];
    sendRes(res,200,'Reviews',await paginate(Testimonial,status?{status}:{},{page,limit,populate:myPopulate}));
});

const findOrFail=async(myId)=>{
    const myTestimonial=await Testimonial.findById(myId);
    if(!myTestimonial) throw new AppError('This review was not found',404);
    return myTestimonial;
};

const updateStatus=catchAsync(async(req,res)=>{
    const myTestimonial=await findOrFail(req.params.id);
    myTestimonial.status=req.body.status;
    sendRes(res,200,`Review ${req.body.status}`,await myTestimonial.save());
});

const deleteTestimonial=catchAsync(async(req,res)=>{
    await (await findOrFail(req.params.id)).softDelete();
    sendRes(res,200,'Review deleted');
});

module.exports={addTestimonial,listProductTestimonials,listTestimonials,updateStatus,deleteTestimonial};
