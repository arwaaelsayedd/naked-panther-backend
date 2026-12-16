const router=require('express').Router();
const myController=require('../controllers/auth.controller');
const {protect}=require('../middlewares/auth.middleware');
const {authLimiter}=require('../middlewares/limiter.middleware');
const {validateBody}=require('../middlewares/validate.middleware');
const {signupSchema,loginSchema}=require('../validations/auth.validation');

router.post('/signup',authLimiter,validateBody(signupSchema),myController.signup);
router.post('/login',authLimiter,validateBody(loginSchema),myController.login);
router.get('/me',protect,myController.me);

module.exports=router;
