const express = require('express');
const router = express.Router();

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const controller = require('../controllers/admin/coupon.controller');

const {
  couponIdSchema,
  createCouponSchema,
  updateCouponSchema,
} = require('../validators/order/coupon.validator');

router.use(protect);

router.get(
  '/',
  authorizePermission('admin.coupons.view'),
  controller.getCoupons
);

router.get(
  '/:id',
  authorizePermission('admin.coupons.view'),
  validate(couponIdSchema, 'params'),
  controller.getCouponById
);

router.post(
  '/',
  authorizePermission('admin.coupons.create'),
  validate(createCouponSchema),
  controller.createCoupon
);

router.put(
  '/:id',
  authorizePermission('admin.coupons.update'),
  validate(couponIdSchema, 'params'),
  validate(updateCouponSchema),
  controller.updateCoupon
);

router.delete(
  '/:id',
  authorizePermission('admin.coupons.delete'),
  validate(couponIdSchema, 'params'),
  controller.deleteCoupon
);

module.exports = router;