const Joi=require('joi');
const {SOCIAL_PLATFORMS}=require('../utils/constants');

const addFaqSchema=Joi.object({
    question:Joi.string().trim().min(3).max(300).required(),
    answer:Joi.string().trim().min(2).max(3000).required(),
    order:Joi.number().integer().min(0).max(9999).default(0)
});
const updateFaqSchema=Joi.object({
    question:Joi.string().trim().min(3).max(300),
    answer:Joi.string().trim().min(2).max(3000),
    order:Joi.number().integer().min(0).max(9999)
}).min(1);

const pageSchema=Joi.object({
    title:Joi.string().trim().min(2).max(120).required(),
    content:Joi.string().trim().min(2).max(50000).required()
});

const homeSchema=Joi.object({
    tag:Joi.string().trim().max(60).allow('').required(),
    title:Joi.string().trim().min(2).max(120).required(),
    subtitle:Joi.string().trim().max(300).allow('').required()
});

const aboutSchema=Joi.object({
    title:Joi.string().trim().min(2).max(120).required(),
    description:Joi.string().trim().min(2).max(5000).required(),
    stats:Joi.array().max(8).required().items(Joi.object({
        label:Joi.string().trim().max(60).required(),
        value:Joi.string().trim().max(30).required()
    }))
});

const settingSchema=Joi.object({
    socialLinks:Joi.array().max(20).required().items(Joi.object({
        platform:Joi.string().valid(...SOCIAL_PLATFORMS).required(),
        url:Joi.string().trim().uri({scheme:['http','https']}).max(300).required(),
        isActive:Joi.boolean().default(true)
    }))
});

module.exports={addFaqSchema,updateFaqSchema,pageSchema,homeSchema,aboutSchema,settingSchema};
