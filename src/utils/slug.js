const crypto=require('crypto');

// Works with English and Arabic names.
const makeSlug=(myText)=>{
    const mySlug=String(myText).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
    return mySlug||`item-${crypto.randomBytes(3).toString('hex')}`;
};

// "linen-shirt" is taken => "linen-shirt-2"
const makeUniqueSlug=async(myModel,myText,myId)=>{
    const myBase=makeSlug(myText);
    let mySlug=myBase;
    for(let i=2;await myModel.exists({slug:mySlug,_id:{$ne:myId}});i++) mySlug=`${myBase}-${i}`;
    return mySlug;
};

module.exports={makeSlug,makeUniqueSlug};
