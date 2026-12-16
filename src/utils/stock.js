const Product=require('../models/product.model');
const AppError=require('./appError');

// Deleted products are included, so an old order can always change its status.
const returnStock=async(myItems,mySession)=>{
    for(const myItem of myItems)
        await Product.updateOne({_id:myItem.product},{$inc:{stock:myItem.qty}},{session:mySession,withDeleted:true});
};

const takeStock=async(myItems,mySession)=>{
    for(const myItem of myItems){
        const myProduct=await Product.findOneAndUpdate(
            {_id:myItem.product,stock:{$gte:myItem.qty}},
            {$inc:{stock:-myItem.qty}},
            {session:mySession,withDeleted:true}
        );
        if(!myProduct) throw new AppError(`Not enough stock for "${myItem.name}"`,409);
    }
};

module.exports={returnStock,takeStock};
