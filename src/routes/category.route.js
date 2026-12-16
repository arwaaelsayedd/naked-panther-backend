const router=require('express').Router();
const myController=require('../controllers/category.controller');
const myUpload=require('../middlewares/upload.middleware');
const {optionalAuth,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody,validateQuery,validateId}=require('../middlewares/validate.middleware');
const {addCategorySchema,updateCategorySchema,listCategoriesSchema}=require('../validations/category.validation');

router.param('id',validateId);

router.get('/',optionalAuth,validateQuery(listCategoriesSchema),myController.listCategories);
router.get('/:slug',myController.getCategory);
router.post('/',adminOnly,myUpload,validateBody(addCategorySchema),myController.addCategory);
router.patch('/:id',adminOnly,myUpload,validateBody(updateCategorySchema),myController.updateCategory);
router.delete('/:id',adminOnly,myController.deleteCategory);

module.exports=router;
