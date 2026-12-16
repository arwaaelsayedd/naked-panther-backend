const router=require('express').Router();
const myController=require('../controllers/setting.controller');
const {optionalAuth,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody}=require('../middlewares/validate.middleware');
const {settingSchema}=require('../validations/content.validation');

router.get('/',optionalAuth,myController.getSettings);
router.put('/',adminOnly,validateBody(settingSchema),myController.saveSettings);

module.exports=router;
