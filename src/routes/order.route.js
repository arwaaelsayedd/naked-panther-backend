const router=require('express').Router();
const myController=require('../controllers/order.controller');
const {protect,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody,validateQuery,validateId}=require('../middlewares/validate.middleware');
const {createOrderSchema,updateStatusSchema,listOrdersSchema,myOrdersSchema}=require('../validations/order.validation');

router.param('id',validateId);

router.post('/',protect,validateBody(createOrderSchema),myController.createOrder);
router.get('/me',protect,validateQuery(myOrdersSchema),myController.listMyOrders);
router.patch('/me/:id/cancel',protect,myController.cancelMyOrder);

router.get('/',adminOnly,validateQuery(listOrdersSchema),myController.listOrders);
router.patch('/:id/status',adminOnly,validateBody(updateStatusSchema),myController.updateOrderStatus);

module.exports=router;
