const router=require('express').Router();
const myController=require('../controllers/cart.controller');
const {protect}=require('../middlewares/auth.middleware');
const {validateBody,validateId}=require('../middlewares/validate.middleware');
const {addItemSchema,updateItemSchema,guestCartSchema}=require('../validations/cart.validation');

router.param('productId',validateId);

// Public
router.post('/preview',validateBody(guestCartSchema),myController.previewCart);

router.use(protect);
router.route('/').get(myController.getCart).post(validateBody(addItemSchema),myController.addItem).delete(myController.clearCart);
router.post('/accept-prices',myController.acceptPrices);
router.post('/merge',validateBody(guestCartSchema),myController.mergeCart);
router.route('/:productId').patch(validateBody(updateItemSchema),myController.updateItem).delete(myController.removeItem);

module.exports=router;
