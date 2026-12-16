const Joi=require('joi');

const idRule=Joi.string().hex().length(24).messages({'string.hex':'{#label} is not a valid id','string.length':'{#label} is not a valid id'});
const phoneRule=Joi.string().trim().pattern(/^\+?[0-9]{8,15}$/).messages({'string.pattern.base':'{#label} must be 8 to 15 digits'});
const pageRules=(myLimit=12)=>({
    page:Joi.number().integer().min(1).max(100000).default(1),
    limit:Joi.number().integer().min(1).max(60).default(myLimit)
});

module.exports={idRule,phoneRule,pageRules};
