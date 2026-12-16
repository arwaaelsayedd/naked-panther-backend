const router=require('express').Router();
const myController=require('../controllers/faq.controller');
const {adminOnly}=require('../middlewares/auth.middleware');
const {validateBody,validateId}=require('../middlewares/validate.middleware');
const {addFaqSchema,updateFaqSchema}=require('../validations/content.validation');

router.param('id',validateId);

router.get('/',myController.listFaqs);
router.post('/',adminOnly,validateBody(addFaqSchema),myController.addFaq);
router.patch('/:id',adminOnly,validateBody(updateFaqSchema),myController.updateFaq);
router.delete('/:id',adminOnly,myController.deleteFaq);

module.exports=router;
