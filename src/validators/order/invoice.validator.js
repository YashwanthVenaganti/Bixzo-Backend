'use strict';

const Joi = require('joi');

const invoiceIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const invoiceOrderParamsSchema = Joi.object({
  orderId: Joi.string().uuid().required(),
});

const invoiceListSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().allow('', null).optional(),
  email_status: Joi.string()
    .valid('PENDING', 'SENT', 'FAILED')
    .optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
  order_id: Joi.string().uuid().optional(),
});

module.exports = {
  invoiceIdSchema,
  invoiceOrderParamsSchema,
  invoiceListSchema,
};
