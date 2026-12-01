
const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const pageRoutes = require('./page.routes');
const productCategoryRoutes = require('./product-category.routes');
const adminRoutes = require('./admin.routes');
const communicationRoutes = require('./communication.routes');
const deliveryRoutes = require('./delivery.routes');
const inventoryRoutes = require('./inventory.routes');
const mediaRoutes = require('./media.routes');
const mixzoRoutes = require('./mixzo.routes');
const orderRoutes = require('./order.routes');
const paymentRoutes = require('./payment.routes');
const invoiceRoutes = require('./invoice.routes');
const productBoxRoutes = require('./product-box.routes');
const seoRoutes = require('./seo.routes');
const adminReportRoutes = require('./admin-report.routes');
const adminCouponRoutes = require('./admin-coupon.routes');
const testimonialRoutes = require('./testimonial.routes');
const socialMediaRoutes = require('./social-media.routes');
const loggedInNewsletterRoutes = require('./logged-in-newsletter.routes');


router.use('/auth', authRoutes);
router.use('/cms/pages', pageRoutes);
router.use('/product-categories', productCategoryRoutes);
router.use('/admin', adminRoutes);
router.use('/communication/newsletter', loggedInNewsletterRoutes);
router.use('/communication', communicationRoutes);
router.use('/deliveries', deliveryRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/media', mediaRoutes);
router.use('/mixzo', mixzoRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/product-boxes', productBoxRoutes);
router.use('/seo', seoRoutes);
router.use('/admin', adminReportRoutes);
router.use('/admin/coupons', adminCouponRoutes);
router.use('/products', require('./product.routes'));
router.use('/product-box-categories',require('./product-box-category.routes'));
router.use('/testimonials', testimonialRoutes);
router.use('/social-media', socialMediaRoutes);
module.exports = router;
