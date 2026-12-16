const router=require('express').Router();
const myController=require('../controllers/testimonial.controller');
const {protect,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody,validateQuery,validateId}=require('../middlewares/validate.middleware');
const {addTestimonialSchema,updateStatusSchema,listTestimonialsSchema,productTestimonialsSchema}=require('../validations/testimonial.validation');

router.param('id',validateId);
router.param('productId',validateId);

router.get('/product/:productId',validateQuery(productTestimonialsSchema),myController.listProductTestimonials);
router.post('/',protect,validateBody(addTestimonialSchema),myController.addTestimonial);

router.get('/',adminOnly,validateQuery(listTestimonialsSchema),myController.listTestimonials);
router.patch('/:id/status',adminOnly,validateBody(updateStatusSchema),myController.updateStatus);
router.delete('/:id',adminOnly,myController.deleteTestimonial);

module.exports=router;
