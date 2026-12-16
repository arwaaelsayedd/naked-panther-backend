const router=require('express').Router();
const myController=require('../controllers/dashboard.controller');
const {adminOnly}=require('../middlewares/auth.middleware');
const {validateQuery}=require('../middlewares/validate.middleware');
const {salesSchema}=require('../validations/dashboard.validation');

router.use(adminOnly);
router.get('/overview',myController.getOverview);
router.get('/sales',validateQuery(salesSchema),myController.getSales);

module.exports=router;
