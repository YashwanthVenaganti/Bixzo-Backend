
const Joi = require('joi');

const orderIdSchema = Joi.object({
  orderId: Joi.string().uuid().required(),
});

const paymentIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const transactionIdSchema = Joi.object({
  transactionId: Joi.string()
    .trim()
    .min(10)
    .max(150)
    .required(),
});

const simulatePaymentSchema = Joi.object({
  result: Joi.string()
    .valid('SUCCESS', 'FAILED')
    .required(),
});

const paymentListSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string()
    .valid('INITIATED', 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')
    .optional(),
  payment_method: Joi.string()
    .valid('COD', 'ONLINE')
    .optional(),
  gateway: Joi.string()
    .valid('NONE', 'DUMMY')
    .optional(),
  search: Joi.string().trim().allow('', null).optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  order_id: Joi.string().uuid().optional(),
  user_id: Joi.string().uuid().optional(),
});

module.exports = {
  orderIdSchema,
  paymentIdSchema,
  transactionIdSchema,
  simulatePaymentSchema,
  paymentListSchema,
};
