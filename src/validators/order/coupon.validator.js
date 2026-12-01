const Joi = require('joi');

const applyCouponSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(3).max(50).required(),
});

const couponIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const createCouponSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(3).max(50).required(),
  description: Joi.string().max(500).allow('', null),
  discount_type: Joi.string()
    .valid('PERCENTAGE', 'FIXED')
    .required(),
  discount_value: Joi.number().positive().required(),
  min_order_amount: Joi.number().min(0).default(0),
  max_discount_amount: Joi.number().positive().allow(null),
  usage_limit: Joi.number().integer().min(1).allow(null),
  usage_per_user: Joi.number().integer().min(1).default(1),
  starts_at: Joi.date().iso().allow(null),
  expires_at: Joi.date().iso().greater(Joi.ref('starts_at')).allow(null),
  is_active: Joi.boolean().default(true),
}).custom((value, helpers) => {
  if (
    value.discount_type === 'PERCENTAGE' &&
    value.discount_value > 100
  ) {
    return helpers.error('any.invalid');
  }

  return value;
}, 'coupon discount validation');

const updateCouponSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(3).max(50),
  description: Joi.string().max(500).allow('', null),
  discount_type: Joi.string().valid('PERCENTAGE', 'FIXED'),
  discount_value: Joi.number().positive(),
  min_order_amount: Joi.number().min(0),
  max_discount_amount: Joi.number().positive().allow(null),
  usage_limit: Joi.number().integer().min(1).allow(null),
  usage_per_user: Joi.number().integer().min(1),
  starts_at: Joi.date().iso().allow(null),
  expires_at: Joi.date().iso().allow(null),
  is_active: Joi.boolean(),
}).min(1);

module.exports = {
  applyCouponSchema,
  couponIdSchema,
  createCouponSchema,
  updateCouponSchema,
};