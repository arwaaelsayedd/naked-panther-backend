const Joi=require('joi');
const {phoneRule,pageRules}=require('./common.validation');
const {emailRule,nameRule,passwordRule}=require('./auth.validation');
const {ROLES}=require('../utils/constants');

const myAddressRules={
    label:Joi.string().trim().max(30),
    city:Joi.string().trim().min(2).max(60),
    street:Joi.string().trim().min(2).max(120),
    building:Joi.string().trim().max(60),
    notes:Joi.string().trim().max(200).allow(''),
    phone:phoneRule,
    isDefault:Joi.boolean()
};
const addressSchema=Joi.object(myAddressRules).fork(['city','street','building','phone'],(myRule)=>myRule.required());
const updateAddressSchema=Joi.object(myAddressRules).min(1);

const addUserSchema=Joi.object({
    name:nameRule.required(),email:emailRule.required(),password:passwordRule.required(),
    role:Joi.string().valid(...ROLES).default('user')
});
const listUsersSchema=Joi.object({...pageRules(20),search:Joi.string().trim().max(80).allow(''),role:Joi.string().valid(...ROLES)});

module.exports={addressSchema,updateAddressSchema,addUserSchema,listUsersSchema};
