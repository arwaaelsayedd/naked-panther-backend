const router=require('express').Router();

router.use('/auth',require('./auth.route'));
router.use('/users',require('./user.route'));
router.use('/categories',require('./category.route'));
router.use('/subcategories',require('./subCategory.route'));
router.use('/products',require('./product.route'));
router.use('/cart',require('./cart.route'));
router.use('/orders',require('./order.route'));
router.use('/testimonials',require('./testimonial.route'));
router.use('/messages',require('./message.route'));
router.use('/faqs',require('./faq.route'));
router.use('/pages',require('./page.route'));
router.use('/home',require('./home.route'));
router.use('/about',require('./about.route'));
router.use('/settings',require('./setting.route'));
router.use('/dashboard',require('./dashboard.route'));

module.exports=router;
