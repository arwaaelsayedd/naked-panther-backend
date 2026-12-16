const crypto=require('crypto');
const Cart=require('../models/cart.model');
const Order=require('../models/order.model');
const Product=require('../models/product.model');
const User=require('../models/user.model');
const AppError=require('../utils/appError');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const paginate=require('../utils/paginate');
const escapeRegex=require('../utils/escapeRegex');
const runInTransaction=require('../utils/transaction');
const {getVisibleFilter,roundMoney}=require('../utils/product');
const {returnStock,takeStock}=require('../utils/stock');
const {CLOSED_STATUSES}=require('../utils/constants');

const makeOrderNo=_=>`NP-${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}`.toUpperCase();
const isClosed=(myStatus)=>CLOSED_STATUSES.includes(myStatus);

// Takes the stock of one cart line and returns the copy that is saved in the order.
const buyItem=async(myItem,myVisible,mySession)=>{
    const myProduct=await Product.findOneAndUpdate(
        {$and:[{_id:myItem.product,stock:{$gte:myItem.qty}},myVisible]},
        {$inc:{stock:-myItem.qty}},
        {returnDocument:'after',session:mySession}
    );
    if(!myProduct){
        const myOld=await Product.findById(myItem.product).session(mySession).setOptions({withDeleted:true});
        throw new AppError(`"${myOld?.name||'A product'}" is not available in this quantity. Please check your cart`,409);
    }
    if(myProduct.price!==myItem.priceAtAdd) throw new AppError('Some prices changed. Please accept the new prices in your cart first',409);
    return {product:myProduct._id,name:myProduct.name,image:myProduct.image,qty:myItem.qty,price:myProduct.price};
};

const createOrder=catchAsync(async(req,res)=>{
    const myAddress=req.user.addresses.id(req.body.addressId);
    if(!myAddress) throw new AppError('This address was not found',404);
    // If any step fails, the stock, the order and the cart all stay as they were.
    const myOrder=await runInTransaction(async(mySession)=>{
        const myCart=await Cart.findOne({user:req.user._id}).session(mySession);
        if(!myCart?.items.length) throw new AppError('Your cart is empty',400);
        const myVisible=await getVisibleFilter(mySession);
        const myItems=[];
        for(const myItem of myCart.items) myItems.push(await buyItem(myItem,myVisible,mySession));
        const [myNewOrder]=await Order.create([{
            orderNo:makeOrderNo(),
            user:req.user._id,
            items:myItems,
            addressText:`${myAddress.building}, ${myAddress.street}, ${myAddress.city}${myAddress.notes?` (${myAddress.notes})`:''}`,
            phone:myAddress.phone,
            total:roundMoney(myItems.reduce((mySum,myItem)=>mySum+myItem.price*myItem.qty,0))
        }],{session:mySession});
        myCart.items=[];
        await myCart.save({session:mySession});
        return myNewOrder;
    });
    sendRes(res,201,'Your order is placed',myOrder);
});

const listMyOrders=catchAsync(async(req,res)=>
    sendRes(res,200,'Your orders',await paginate(Order,{user:req.user._id},req.myQuery)));

// Moves an order to a new status and keeps the stock right.
const changeStatus=(myFilter,myNewStatus,myCheck)=>runInTransaction(async(mySession)=>{
    const myOrder=await Order.findOne(myFilter).session(mySession);
    if(!myOrder) throw new AppError('This order was not found',404);
    myCheck?.(myOrder);
    if(!isClosed(myOrder.status)&&isClosed(myNewStatus)) await returnStock(myOrder.items,mySession);
    if(isClosed(myOrder.status)&&!isClosed(myNewStatus)) await takeStock(myOrder.items,mySession);
    myOrder.status=myNewStatus;
    await myOrder.save({session:mySession});
    return myOrder;
});

const cancelMyOrder=catchAsync(async(req,res)=>{
    const myOrder=await changeStatus({_id:req.params.id,user:req.user._id},'cancelled_by_user',(myItem)=>{
        if(myItem.status!=='pending') throw new AppError('You can cancel an order only while it is pending',409);
    });
    sendRes(res,200,'Your order is cancelled',myOrder);
});

const listOrders=catchAsync(async(req,res)=>{
    const {page,limit,status,search}=req.myQuery;
    const myFilter={};
    if(status) myFilter.status=status;
    if(search){
        const mySearch=new RegExp(escapeRegex(search),'i');
        const myUsers=await User.find({$or:[{name:mySearch},{email:mySearch}]}).setOptions({withDeleted:true}).distinct('_id');
        myFilter.$or=[{orderNo:mySearch},{phone:mySearch},{user:{$in:myUsers}}];
    }
    const myPopulate=[{path:'user',select:'name email',options:{withDeleted:true}}];
    sendRes(res,200,'Orders',await paginate(Order,myFilter,{page,limit,populate:myPopulate}));
});

const updateOrderStatus=catchAsync(async(req,res)=>{
    const myOrder=await changeStatus({_id:req.params.id},req.body.status);
    await myOrder.populate({path:'user',select:'name email',options:{withDeleted:true}});
    sendRes(res,200,'Order status changed',myOrder);
});

module.exports={createOrder,listMyOrders,cancelMyOrder,listOrders,updateOrderStatus};
