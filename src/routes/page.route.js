const router=require('express').Router();
const myController=require('../controllers/page.controller');
const {adminOnly}=require('../middlewares/auth.middleware');
const {validateBody}=require('../middlewares/validate.middleware');
const {pageSchema}=require('../validations/content.validation');

router.get('/',adminOnly,myController.listPages);
router.get('/:slug',myController.getPage);
router.put('/:slug',adminOnly,validateBody(pageSchema),myController.savePage);
router.delete('/:slug',adminOnly,myController.deletePage);

module.exports=router;
