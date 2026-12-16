const myEnv=require('../config/env');
const Order=require('../models/order.model');
const Testimonial=require('../models/testimonial.model');
const Message=require('../models/message.model');
const catchAsync=require('../utils/catchAsync');
const sendRes=require('../utils/sendRes');
const {CLOSED_STATUSES}=require('../utils/constants');
const {roundMoney}=require('../utils/product');

const getOverview=catchAsync(async(_req,res)=>{
    const [pendingOrders,pendingTestimonials,unseenMessages]=await Promise.all([
        Order.countDocuments({status:'pending'}),
        Testimonial.countDocuments({status:'pending'}),
        Message.countDocuments({isSeen:false})
    ]);
    sendRes(res,200,'Overview',{pendingOrders,pendingTestimonials,unseenMessages});
});

// '2026-01-31',1 => '2026-02-01'
const addDays=(myDay,myCount)=>{
    const myDate=new Date(`${myDay}T00:00:00Z`);
    myDate.setUTCDate(myDate.getUTCDate()+myCount);
    return myDate.toISOString().slice(0,10);
};
const countDays=(myFrom,myTo)=>Math.round((Date.parse(myTo)-Date.parse(myFrom))/86400000)+1;

const getPeriod=async(from,to)=>{
    const timezone=myEnv.storeTimezone;
    const [myResult]=await Order.aggregate([
        // A wide range first, so MongoDB can use the index. The exact day check comes next.
        {$match:{
            status:{$nin:CLOSED_STATUSES},
            createdAt:{$gte:new Date(`${addDays(from,-1)}T00:00:00Z`),$lt:new Date(`${addDays(to,2)}T00:00:00Z`)}
        }},
        {$addFields:{day:{$dateToString:{date:'$createdAt',format:'%Y-%m-%d',timezone}},pieces:{$sum:'$items.qty'}}},
        {$match:{day:{$gte:from,$lte:to}}},
        {$facet:{
            totals:[{$group:{_id:null,totalSales:{$sum:'$total'},itemsSold:{$sum:'$pieces'},ordersCount:{$sum:1}}}],
            days:[{$group:{_id:'$day',total:{$sum:'$total'},orders:{$sum:1}}}],
            topProducts:[
                {$unwind:'$items'},
                {$group:{
                    _id:'$items.product',
                    name:{$last:'$items.name'},
                    qty:{$sum:'$items.qty'},
                    total:{$sum:{$multiply:['$items.qty','$items.price']}}
                }},
                {$sort:{qty:-1,total:-1,_id:1}},
                {$limit:5}
            ]
        }}
    ]);
    const myTotals=myResult.totals[0]||{totalSales:0,itemsSold:0,ordersCount:0};
    const myDays=new Map(myResult.days.map((myDay)=>[myDay._id,myDay]));
    return {
        from,to,
        totalSales:roundMoney(myTotals.totalSales),
        itemsSold:myTotals.itemsSold,
        ordersCount:myTotals.ordersCount,
        // Days without sales are sent as 0, so the chart has no holes
        salesByDay:Array.from({length:countDays(from,to)},(_,i)=>{
            const day=addDays(from,i);
            const myDay=myDays.get(day);
            return {day,total:roundMoney(myDay?.total||0),orders:myDay?.orders||0};
        }),
        topProducts:myResult.topProducts.map(({_id,name,qty,total})=>({product:_id,name,qty,total:roundMoney(total)}))
    };
};

// null means there is nothing to compare with
const getChange=(myNow,myBefore)=>myBefore?Math.round((myNow-myBefore)/myBefore*1000)/10:null;

const getSales=catchAsync(async(req,res)=>{
    const {from,to,compare}=req.myQuery;
    const current=await getPeriod(from,to);
    if(!compare) return sendRes(res,200,'Sales report',{current,previous:null,change:null});
    // The previous period has the same number of days and ends right before this one
    const previous=await getPeriod(addDays(from,-countDays(from,to)),addDays(from,-1));
    sendRes(res,200,'Sales report',{
        current,previous,
        change:{
            totalSales:getChange(current.totalSales,previous.totalSales),
            itemsSold:getChange(current.itemsSold,previous.itemsSold),
            ordersCount:getChange(current.ordersCount,previous.ordersCount)
        }
    });
});

module.exports={getOverview,getSales};
