const Joi=require('joi');
const {idRule}=require('./common.validation');
const {MAX_QTY}=require('../utils/constants');

const qtyRule=Joi.number().integer().min(1).max(MAX_QTY);

const addItemSchema=Joi.object({product:idRule.required(),qty:qtyRule.default(1)});
const updateItemSchema=Joi.object({qty:qtyRule.required()});
// priceAtAdd only decides if the "price changed" warning shows. It is never charged.
const guestCartSchema=Joi.object({
    items:Joi.array().max(100).required().items(Joi.object({
        product:idRule.required(),qty:qtyRule.required(),priceAtAdd:Joi.number().min(0)
    }))
});

module.exports={addItemSchema,updateItemSchema,guestCartSchema};
