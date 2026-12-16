// Returns { items, total, page, pages }
module.exports=async(myModel,myFilter,{page,limit,sort={createdAt:-1,_id:-1},populate=[]})=>{
    const [items,total]=await Promise.all([
        myModel.find(myFilter).sort(sort).skip((page-1)*limit).limit(limit).populate(populate),
        myModel.countDocuments(myFilter)
    ]);
    return {items,total,page,pages:Math.max(1,Math.ceil(total/limit))};
};
