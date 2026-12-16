const Joi=require('joi');
const {pageRules}=require('./common.validation');
const {emailRule,nameRule}=require('./auth.validation');

const sendMessageSchema=Joi.object({
    name:nameRule.required(),
    email:emailRule.required(),
    subject:Joi.string().trim().max(120).allow(''),
    message:Joi.string().trim().min(5).max(3000).required()
});
const seenSchema=Joi.object({isSeen:Joi.boolean().required()});
const listMessagesSchema=Joi.object({...pageRules(20),isSeen:Joi.boolean()});

module.exports={sendMessageSchema,seenSchema,listMessagesSchema};
