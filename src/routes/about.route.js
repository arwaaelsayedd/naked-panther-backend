const router=require('express').Router();
const myController=require('../controllers/about.controller');
const {adminOnly}=require('../middlewares/auth.middleware');
const {validateBody}=require('../middlewares/validate.middleware');
const {aboutSchema}=require('../validations/content.validation');

router.get('/',myController.getAbout);
router.put('/',adminOnly,validateBody(aboutSchema),myController.saveAbout);

module.exports=router;
