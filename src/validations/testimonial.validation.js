const Joi=require('joi');
const {idRule,pageRules}=require('./common.validation');
const {TESTIMONIAL_STATUSES}=require('../utils/constants');

const addTestimonialSchema=Joi.object({
    product:idRule.required(),
    rank:Joi.number().integer().min(1).max(5).required(),
    message:Joi.string().trim().min(3).max(1000).required()
});
const updateStatusSchema=Joi.object({status:Joi.string().valid('accepted','rejected').required()});
const listTestimonialsSchema=Joi.object({...pageRules(20),status:Joi.string().valid(...TESTIMONIAL_STATUSES)});
const productTestimonialsSchema=Joi.object(pageRules(6));

module.exports={addTestimonialSchema,updateStatusSchema,listTestimonialsSchema,productTestimonialsSchema};
