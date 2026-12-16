const Joi=require('joi');

const emailRule=Joi.string().trim().lowercase().email().max(120);
const nameRule=Joi.string().trim().min(2).max(60);
// bcrypt reads only the first 72 bytes, so the password must stay below that
const passwordRule=Joi.string().min(8).max(72,'utf8').pattern(/[A-Za-z؀-ۿ]/).pattern(/[0-9]/)
    .messages({'string.pattern.base':'{#label} must have letters and numbers'});

const signupSchema=Joi.object({name:nameRule.required(),email:emailRule.required(),password:passwordRule.required()});
const loginSchema=Joi.object({email:emailRule.required(),password:Joi.string().max(200).required()});

module.exports={signupSchema,loginSchema,emailRule,nameRule,passwordRule};
