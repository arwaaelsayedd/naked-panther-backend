const Joi=require('joi');
const {idRule}=require('./common.validation');

const nameRule=Joi.string().trim().min(2).max(60);

const addCategorySchema=Joi.object({name:nameRule.required(),isAvailable:Joi.boolean()});
const updateCategorySchema=Joi.object({name:nameRule,isAvailable:Joi.boolean()});
const addSubCategorySchema=Joi.object({name:nameRule.required(),category:idRule.required(),isAvailable:Joi.boolean()});
const updateSubCategorySchema=Joi.object({name:nameRule,category:idRule,isAvailable:Joi.boolean()});
const listCategoriesSchema=Joi.object({all:Joi.boolean().default(false)});
const listSubCategoriesSchema=Joi.object({all:Joi.boolean().default(false),category:idRule});

module.exports={addCategorySchema,updateCategorySchema,addSubCategorySchema,updateSubCategorySchema,listCategoriesSchema,listSubCategoriesSchema};
