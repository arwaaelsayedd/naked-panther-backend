const router=require('express').Router();
const myController=require('../controllers/product.controller');
const myUpload=require('../middlewares/upload.middleware');
const {optionalAuth,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody,validateQuery,validateId}=require('../middlewares/validate.middleware');
const {addProductSchema,updateProductSchema,listProductsSchema}=require('../validations/product.validation');

router.param('id',validateId);

router.get('/',optionalAuth,validateQuery(listProductsSchema),myController.listProducts);
router.get('/:slug',optionalAuth,myController.getProduct);
router.get('/:slug/related',optionalAuth,myController.getRelated);
router.post('/',adminOnly,myUpload,validateBody(addProductSchema),myController.addProduct);
router.patch('/:id',adminOnly,myUpload,validateBody(updateProductSchema),myController.updateProduct);
router.delete('/:id',adminOnly,myController.deleteProduct);

module.exports=router;
