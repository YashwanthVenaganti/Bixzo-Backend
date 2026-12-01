const express = require('express');
const router = express.Router();

const { protect } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');

const paymentController = require('../controllers/order/payment.controller');

const {
  orderIdSchema,
  paymentIdSchema,
  transactionIdSchema,
  simulatePaymentSchema,
  paymentListSchema,
} = require('../validators/order/payment.validator');

router.use(protect);

router.get(
  '/',
  validate(paymentListSchema, 'query'),
  paymentController.getAllPayments
);

router.post(
  '/dummy/:orderId/create',
  validate(orderIdSchema, 'params'),
  paymentController.createMockPayment
);

router.post(
  '/dummy/:transactionId/simulate',
  validate(transactionIdSchema, 'params'),
  validate(simulatePaymentSchema),
  paymentController.simulatePayment
);

router.get(
  '/orders/:orderId',
  validate(orderIdSchema, 'params'),
  paymentController.getPaymentByOrder
);

router.get(
  '/:id',
  validate(paymentIdSchema, 'params'),
  paymentController.getPaymentById
);

module.exports = router;
