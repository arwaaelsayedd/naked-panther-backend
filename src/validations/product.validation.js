const Joi=require('joi');
const {idRule,pageRules}=require('./common.validation');
const {SEASONS}=require('../utils/constants');

const myRules={
    name:Joi.string().trim().min(2).max(120),
    desc:Joi.string().trim().min(5).max(3000),
    price:Joi.number().min(0).max(1000000).precision(2),
    stock:Joi.number().integer().min(0).max(1000000),
    slug:Joi.string().trim().max(140),
    category:idRule,
    subCategory:idRule,
    season:Joi.string().valid(...SEASONS),
    isAvailable:Joi.boolean(),
    newArrival:Joi.boolean(),
    bestSeller:Joi.boolean()
};

const addProductSchema=Joi.object(myRules).fork(['name','desc','price','stock','category','subCategory'],(myRule)=>myRule.required());
const updateProductSchema=Joi.object(myRules);

// category and subCategory can be an id or a slug
const listProductsSchema=Joi.object({
    ...pageRules(12),
    category:Joi.string().trim().max(140),
    subCategory:Joi.string().trim().max(140),
    season:Joi.string().valid(...SEASONS),
    newArrival:Joi.boolean(),
    bestSeller:Joi.boolean(),
    search:Joi.string().trim().max(80).allow(''),
    sort:Joi.string().valid('newest','price_asc','price_desc').default('newest'),
    all:Joi.boolean().default(false)
});

module.exports={addProductSchema,updateProductSchema,listProductsSchema};
