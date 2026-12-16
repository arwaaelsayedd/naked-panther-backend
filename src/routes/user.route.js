const router=require('express').Router();
const myController=require('../controllers/user.controller');
const {protect,adminOnly}=require('../middlewares/auth.middleware');
const {validateBody,validateQuery,validateId}=require('../middlewares/validate.middleware');
const {addressSchema,updateAddressSchema,addUserSchema,listUsersSchema}=require('../validations/user.validation');

router.param('id',validateId);

router.route('/me/addresses').all(protect)
    .get(myController.listAddresses)
    .post(validateBody(addressSchema),myController.addAddress);
router.route('/me/addresses/:id').all(protect)
    .patch(validateBody(updateAddressSchema),myController.updateAddress)
    .delete(myController.deleteAddress);
router.patch('/me/addresses/:id/default',protect,myController.setDefaultAddress);

router.route('/').all(adminOnly)
    .get(validateQuery(listUsersSchema),myController.listUsers)
    .post(validateBody(addUserSchema),myController.addUser);
router.delete('/:id',adminOnly,myController.deleteUser);

module.exports=router;
