const express = require('express');
const router = express.Router();

const { protect, optionalProtect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const cartController = require('../controllers/order/cart.controller');
const orderController = require('../controllers/order/order.controller');
const invoiceController = require('../controllers/order/invoice.controller');

const {
  addCartItemSchema,
  updateCartItemSchema,
  cartItemParamsSchema,
} = require('../validators/order/cart.validator');

const {
  checkoutContactSchema,
  checkoutAddressSchema,
  checkoutScheduleSchema,
  checkoutPaySchema,
  proceedToCheckoutSchema,
  placeOrderSchema,
  idSchema,
  orderListSchema,
  updateOrderStatusSchema,
  invoiceParamsSchema,
} = require('../validators/order/order.validator');

const {
  invoiceListSchema,
} = require('../validators/order/invoice.validator');

const {
  applyCouponSchema,
} = require('../validators/order/coupon.validator');

router.get(
  '/cart',
  optionalProtect,
  cartController.getCart
);

router.post(
  '/cart/items',
  optionalProtect,
  validate(addCartItemSchema),
  cartController.addToCart
);

router.put(
  '/cart/items/:itemId',
  optionalProtect,
  validate(cartItemParamsSchema, 'params'),
  validate(updateCartItemSchema),
  cartController.updateCartItem
);

router.delete(
  '/cart/items/:itemId',
  optionalProtect,
  validate(cartItemParamsSchema, 'params'),
  cartController.removeCartItem
);

router.delete(
  '/cart',
  optionalProtect,
  cartController.clearCart
);

router.use(protect);

router.post(
  '/cart/apply-coupon',
  validate(applyCouponSchema),
  cartController.applyCoupon
);

router.delete(
  '/cart/remove-coupon',
  cartController.removeCoupon
);

router.post(
  '/checkout/contact',
  validate(checkoutContactSchema),
  orderController.saveCheckoutContact
);

router.post(
  '/checkout/address',
  validate(checkoutAddressSchema),
  orderController.saveCheckoutAddress
);

router.post(
  '/checkout/schedule',
  validate(checkoutScheduleSchema),
  orderController.saveCheckoutSchedule
);

router.get(
  '/checkout/summary',
  orderController.getCheckoutSummary
);

router.post(
  '/checkout/pay',
  validate(checkoutPaySchema),
  orderController.checkoutPay
);

router.post(
  '/proceed-to-checkout',
  validate(proceedToCheckoutSchema),
  orderController.proceedToCheckout
);

router.get(
  '/',
  validate(orderListSchema, 'query'),
  orderController.getAllOrders
);

router.post(
  '/',
  validate(placeOrderSchema),
  orderController.placeOrder
);

router.get(
  '/statuses',
  orderController.getOrderStatuses
);

router.get(
  '/my-orders',
  validate(orderListSchema, 'query'),
  orderController.getMyOrders
);

router.get(
  '/invoices',
  validate(invoiceListSchema, 'query'),
  invoiceController.getAllInvoices
);

router.get(
  '/:id',
  validate(idSchema, 'params'),
  orderController.getOrderById
);

router.patch(
  '/:id/status',
  authorizePermission('ORDER_STATUS_UPDATE'),
  validate(idSchema, 'params'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

router.patch(
  '/:id/cancel',
  validate(idSchema, 'params'),
  orderController.cancelOrder
);

router.get(
  '/:orderId/invoice',
  validate(invoiceParamsSchema, 'params'),
  invoiceController.getInvoice
);

router.get(
  '/:orderId/invoice/download',
  validate(invoiceParamsSchema, 'params'),
  invoiceController.downloadInvoice
);

module.exports = router;
