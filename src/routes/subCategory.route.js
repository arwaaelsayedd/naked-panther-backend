const router=require('express').Router();
const myController=require('../controllers/subCategory.controller');
const myUpload=require('../middlewares/upload.middleware');
const {optionalAuth,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody,validateQuery,validateId}=require('../middlewares/validate.middleware');
const {addSubCategorySchema,updateSubCategorySchema,listSubCategoriesSchema}=require('../validations/category.validation');

router.param('id',validateId);

router.get('/',optionalAuth,validateQuery(listSubCategoriesSchema),myController.listSubCategories);
router.post('/',adminOnly,myUpload,validateBody(addSubCategorySchema),myController.addSubCategory);
router.patch('/:id',adminOnly,myUpload,validateBody(updateSubCategorySchema),myController.updateSubCategory);
router.delete('/:id',adminOnly,myController.deleteSubCategory);

module.exports=router;
