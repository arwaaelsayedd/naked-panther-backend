const Cart=require('../models/cart.model');
const Product=require('../models/product.model');
const AppError=require('./appError');
const {getVisibleFilter,presentProduct,roundMoney}=require('./product');
const {LOW_STOCK,MAX_QTY}=require('./constants');

const myPopulate=[{path:'category',select:'name slug'},{path:'subCategory',select:'name slug'}];

const findVisibleProducts=async(myIds)=>{
    const myVisible=await getVisibleFilter();
    const myProducts=await Product.find({$and:[{_id:{$in:myIds}},myVisible]}).populate(myPopulate);
    return new Map(myProducts.map((myProduct)=>[myProduct.id,myProduct]));
};

// Compares the saved prices with today's prices and leaves out products that are no longer sold.
const buildCart=async(myItems,isAdmin=false)=>{
    const myProducts=await findVisibleProducts(myItems.map((myItem)=>myItem.product));
    const myKept=myItems.filter((myItem)=>myProducts.has(String(myItem.product)));
    const items=myKept.map((myItem)=>{
        const myProduct=myProducts.get(String(myItem.product));
        const priceAtAdd=myItem.priceAtAdd??myProduct.price;
        return {
            product:presentProduct(myProduct,isAdmin),
            qty:myItem.qty,
            priceAtAdd,
            currentPrice:myProduct.price,
            isPriceChanged:priceAtAdd!==myProduct.price,
            enoughStock:myProduct.stock>=myItem.qty,
            lineTotal:roundMoney(myProduct.price*myItem.qty)
        };
    });
    return {
        myKept,
        myView:{
            items,
            count:items.reduce((mySum,myItem)=>mySum+myItem.qty,0),
            total:roundMoney(items.reduce((mySum,myItem)=>mySum+myItem.lineTotal,0)),
            hasPriceChanges:items.some((myItem)=>myItem.isPriceChanged),
            hasStockProblem:items.some((myItem)=>!myItem.enoughStock),
            removedCount:myItems.length-myKept.length
        }
    };
};

const getOrCreateCart=async(myUserId)=>{
    const myCart=await Cart.findOne({user:myUserId});
    if(myCart) return myCart;
    try{
        return await Cart.create({user:myUserId,items:[]});
    }catch(myError){
        // Two first requests at the same time: the other one made the cart
        if(myError.code===11000) return Cart.findOne({user:myUserId});
        throw myError;
    }
};

// Loads the cart, lets myChange edit it, and saves it.
// Tries again if another request saved the same cart in between.
const changeCart=async(myUserId,myChange)=>{
    for(let myTry=1;;myTry++){
        const myCart=await getOrCreateCart(myUserId);
        const myResult=await myChange(myCart);
        try{
            if(myCart.isModified()) await myCart.save();
            return myResult;
        }catch(myError){
            if(myError.name!=='VersionError'||myTry===5) throw myError;
        }
    }
};

// The cart as the user sees it. Unavailable products are removed from the database too.
const showCart=(myUser)=>changeCart(myUser._id,async(myCart)=>{
    const {myKept,myView}=await buildCart(myCart.items,myUser.role==='admin');
    if(myKept.length!==myCart.items.length) myCart.items=myKept;
    return myView;
});

const checkStock=(myProduct,myQty)=>{
    if(myProduct.stock<=0) throw new AppError(`"${myProduct.name}" is out of stock`,409);
    if(myQty>myProduct.stock) throw new AppError(myProduct.stock<=LOW_STOCK
        ?`Only ${myProduct.stock} left of "${myProduct.name}"`
        :`Not enough stock for "${myProduct.name}"`,409);
    if(myQty>MAX_QTY) throw new AppError(`You can buy ${MAX_QTY} pieces of one product at most`,409);
};

module.exports={findVisibleProducts,buildCart,changeCart,showCart,checkStock};
