const Joi=require('joi');

// A real day in the form 2026-12-31
const dayRule=Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((myValue,myHelpers)=>{
    const myDate=new Date(`${myValue}T00:00:00Z`);
    if(Number.isNaN(myDate.getTime())||myDate.toISOString().slice(0,10)!==myValue) return myHelpers.error('any.invalid');
    return myValue;
}).messages({'string.pattern.base':'{#label} must look like 2026-12-31','any.invalid':'{#label} is not a real day'});

const salesSchema=Joi.object({
    from:dayRule.required(),
    to:dayRule.required(),
    compare:Joi.boolean().default(false)
}).custom((myValue,myHelpers)=>{
    const myDays=(Date.parse(myValue.to)-Date.parse(myValue.from))/86400000+1;
    if(myDays<1) return myHelpers.message('"to" must be the same day as "from" or after it');
    if(myDays>366) return myHelpers.message('The report can cover 366 days at most');
    return myValue;
});

module.exports={salesSchema};
