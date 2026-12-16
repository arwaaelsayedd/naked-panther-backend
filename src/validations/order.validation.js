const Joi=require('joi');
const {idRule,pageRules}=require('./common.validation');
const {ORDER_STATUSES}=require('../utils/constants');

const createOrderSchema=Joi.object({addressId:idRule.required()});
const updateStatusSchema=Joi.object({status:Joi.string().valid(...ORDER_STATUSES).required()});
const listOrdersSchema=Joi.object({
    ...pageRules(20),
    status:Joi.string().valid(...ORDER_STATUSES),
    search:Joi.string().trim().max(60).allow('')
});
const myOrdersSchema=Joi.object(pageRules(10));

module.exports={createOrderSchema,updateStatusSchema,listOrdersSchema,myOrdersSchema};
