
const Joi = require('joi');

const deliveryStatuses = [
  'PENDING',
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'FAILED',
  'RETURNED',
  'CANCELLED',
];

const deliveryMethods = [
  'STANDARD',
  'EXPRESS',
  'SAME_DAY',
];

const createDeliverySchema = Joi.object({
  order_id: Joi.string().uuid().required(),
  recipient_name: Joi.string().trim().max(150).required(),
  recipient_email: Joi.string().email().max(255).required(),
  recipient_phone: Joi.string().trim().max(20).required(),
  address_line_1: Joi.string().trim().max(255).required(),
  address_line_2: Joi.string().trim().max(255).allow('', null),
  city: Joi.string().trim().max(100).required(),
  state: Joi.string().trim().max(100).required(),
  postal_code: Joi.string().trim().max(20).required(),
  country: Joi.string().trim().max(100).required(),
  delivery_method: Joi.string()
    .valid(...deliveryMethods)
    .default('STANDARD'),
  courier_name: Joi.string().trim().max(150).allow('', null),
  tracking_number: Joi.string().trim().max(150).allow('', null),
  estimated_delivery_date: Joi.date().iso().allow(null),
  delivery_notes: Joi.string().allow('', null),
});

const updateDeliverySchema = Joi.object({
  recipient_name: Joi.string().trim().max(150),
  recipient_email: Joi.string().email().max(255),
  recipient_phone: Joi.string().trim().max(20),
  address_line_1: Joi.string().trim().max(255),
  address_line_2: Joi.string().trim().max(255).allow('', null),
  city: Joi.string().trim().max(100),
  state: Joi.string().trim().max(100),
  postal_code: Joi.string().trim().max(20),
  country: Joi.string().trim().max(100),
  delivery_method: Joi.string().valid(...deliveryMethods),
  courier_name: Joi.string().trim().max(150).allow('', null),
  tracking_number: Joi.string().trim().max(150).allow('', null),
  estimated_delivery_date: Joi.date().iso().allow(null),
  delivery_notes: Joi.string().allow('', null),
}).min(1);

const updateDeliveryStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...deliveryStatuses)
    .required(),
});

const deliveryIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const trackingNumberSchema = Joi.object({
  trackingNumber: Joi.string().trim().max(150).required(),
});

const deliveryListSchema = Joi.object({
  status: Joi.string().valid(...deliveryStatuses),
  delivery_method: Joi.string().valid(...deliveryMethods),
  search: Joi.string().trim().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
  createDeliverySchema,
  updateDeliverySchema,
  updateDeliveryStatusSchema,
  deliveryIdSchema,
  trackingNumberSchema,
  deliveryListSchema,
};
