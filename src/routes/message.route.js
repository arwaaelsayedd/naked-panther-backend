const router=require('express').Router();
const myController=require('../controllers/message.controller');
const {adminOnly}=require('../middlewares/auth.middleware');
const {contactLimiter}=require('../middlewares/limiter.middleware');
const {validateBody,validateQuery,validateId}=require('../middlewares/validate.middleware');
const {sendMessageSchema,seenSchema,listMessagesSchema}=require('../validations/message.validation');

router.param('id',validateId);

router.post('/',validateBody(sendMessageSchema),contactLimiter,myController.sendMessage);

router.get('/',adminOnly,validateQuery(listMessagesSchema),myController.listMessages);
router.get('/:id',adminOnly,myController.getMessage);
router.patch('/:id/seen',adminOnly,validateBody(seenSchema),myController.setSeen);
router.delete('/:id',adminOnly,myController.deleteMessage);

module.exports=router;
