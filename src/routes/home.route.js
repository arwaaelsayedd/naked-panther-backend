const router=require('express').Router();
const myController=require('../controllers/home.controller');
const {optionalAuth,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody}=require('../middlewares/validate.middleware');
const {homeSchema}=require('../validations/content.validation');

router.get('/',optionalAuth,myController.getHome);
router.put('/',adminOnly,validateBody(homeSchema),myController.saveHome);

module.exports=router;
