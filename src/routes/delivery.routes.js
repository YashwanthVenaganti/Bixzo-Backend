const express = require('express');
const router = express.Router();

const deliveryController = require(
  '../controllers/delivery/delivery.controller'
);

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require(
  '../middlewares/permission.middleware'
);
const { validate } = require('../middlewares/validate.middleware');

const {
  createDeliverySchema,
  updateDeliverySchema,
  updateDeliveryStatusSchema,
  deliveryIdSchema,
  trackingNumberSchema,
  deliveryListSchema,
} = require('../validators/delivery/delivery.validator');

router.get(
  '/track/:trackingNumber',
  validate(trackingNumberSchema, 'params'),
  deliveryController.trackDelivery
);

router.use(protect);

router.post(
  '/',
  authorizePermission('admin.deliveries.create'),
  validate(createDeliverySchema),
  deliveryController.createDelivery
);

router.get(
  '/',
  authorizePermission('admin.deliveries.view'),
  validate(deliveryListSchema, 'query'),
  deliveryController.getAllDeliveries
);

router.get(
  '/:id',
  authorizePermission('admin.deliveries.view'),
  validate(deliveryIdSchema, 'params'),
  deliveryController.getDeliveryById
);

router.put(
  '/:id',
  authorizePermission('admin.deliveries.update'),
  validate(deliveryIdSchema, 'params'),
  validate(updateDeliverySchema),
  deliveryController.updateDelivery
);

router.patch(
  '/:id/status',
  authorizePermission('admin.deliveries.update'),
  validate(deliveryIdSchema, 'params'),
  validate(updateDeliveryStatusSchema),
  deliveryController.updateDeliveryStatus
);

router.delete(
  '/:id',
  authorizePermission('admin.deliveries.delete'),
  validate(deliveryIdSchema, 'params'),
  deliveryController.deleteDelivery
);

module.exports = router;
