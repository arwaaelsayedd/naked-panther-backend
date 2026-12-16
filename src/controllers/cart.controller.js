const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const {findVisibleProducts,buildCart,changeCart,showCart,checkStock}=require('../utils/cart');
const {MAX_QTY}=require('../utils/constants');

const findItem=(myCart,myProductId)=>myCart.items.find((myItem)=>myItem.product.equals(myProductId));

const getProductOrFail=async(myId)=>{
    const myProduct=(await findVisibleProducts([myId])).get(myId);
    if(!myProduct) throw new AppError('This product is not available',404);
    return myProduct;
};

const getCart=catchAsync(async(req,res)=>sendRes(res,200,'Your cart',await showCart(req.user)));

const addItem=catchAsync(async(req,res)=>{
    const {product,qty}=req.body;
    const myProduct=await getProductOrFail(product);
    await changeCart(req.user._id,(myCart)=>{
        const myItem=findItem(myCart,product);
        const myNewQty=(myItem?.qty||0)+qty;
        checkStock(myProduct,myNewQty);
        if(myItem) myItem.qty=myNewQty;
        else myCart.items.push({product,qty,priceAtAdd:myProduct.price});
    });
    sendRes(res,200,'Added to your cart',await showCart(req.user));
});

const updateItem=catchAsync(async(req,res)=>{
    const {productId}=req.params;
    const myProduct=await getProductOrFail(productId);
    await changeCart(req.user._id,(myCart)=>{
        const myItem=findItem(myCart,productId);
        if(!myItem) throw new AppError('This product is not in your cart',404);
        checkStock(myProduct,req.body.qty);
        myItem.qty=req.body.qty;
    });
    sendRes(res,200,'Cart updated',await showCart(req.user));
});

const removeItem=catchAsync(async(req,res)=>{
    await changeCart(req.user._id,(myCart)=>{
        const myItem=findItem(myCart,req.params.productId);
        if(!myItem) throw new AppError('This product is not in your cart',404);
        myCart.items.pull(myItem);
    });
    sendRes(res,200,'Removed from your cart',await showCart(req.user));
});

const clearCart=catchAsync(async(req,res)=>{
    await changeCart(req.user._id,(myCart)=>{myCart.items=[];});
    sendRes(res,200,'Your cart is empty',await showCart(req.user));
});

const acceptPrices=catchAsync(async(req,res)=>{
    await changeCart(req.user._id,async(myCart)=>{
        const myProducts=await findVisibleProducts(myCart.items.map((myItem)=>myItem.product));
        for(const myItem of myCart.items) myItem.priceAtAdd=myProducts.get(String(myItem.product))?.price??myItem.priceAtAdd;
    });
    sendRes(res,200,'New prices accepted',await showCart(req.user));
});

// The guest cart is added to the saved cart. Quantities stop at the stock instead of failing.
const mergeCart=catchAsync(async(req,res)=>{
    const myProducts=await findVisibleProducts(req.body.items.map((myItem)=>myItem.product));
    const myAdjusted=await changeCart(req.user._id,(myCart)=>{
        const myNames=new Set();
        for(const {product,qty,priceAtAdd} of req.body.items){
            const myProduct=myProducts.get(product);
            if(!myProduct) continue;
            const myItem=findItem(myCart,product);
            const myWanted=(myItem?.qty||0)+qty;
            const myNewQty=Math.min(myWanted,myProduct.stock,MAX_QTY);
            if(myNewQty<myWanted) myNames.add(myProduct.name);
            if(myNewQty<1) continue;
            if(myItem) myItem.qty=myNewQty;
            else myCart.items.push({product,qty:myNewQty,priceAtAdd:priceAtAdd??myProduct.price});
        }
        return [...myNames];
    });
    sendRes(res,200,'Your cart is ready',{...await showCart(req.user),adjusted:myAdjusted});
});

// Lets a guest see today's prices and stock without an account. Nothing is saved.
const previewCart=catchAsync(async(req,res)=>{
    const {myView}=await buildCart(req.body.items);
    sendRes(res,200,'Your cart',myView);
});

module.exports={getCart,addItem,updateItem,removeItem,clearCart,acceptPrices,mergeCart,previewCart};
