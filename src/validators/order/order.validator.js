const Joi = require('joi');

const addressSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  phone: Joi.string().trim().min(8).max(20).optional(),
  mobile_number: Joi.string().trim().min(8).max(20).optional(),
  email: Joi.string().trim().email().optional(),
  address_line1: Joi.string().trim().min(3).max(250).optional(),
  delivery_address: Joi.string().trim().min(3).max(250).optional(),
  address_line2: Joi.string().allow('', null).optional(),
  apartment: Joi.string().allow('', null).optional(),
  landmark: Joi.string().allow('', null).optional(),
  city: Joi.string().trim().optional(),
  delivery_city: Joi.string().trim().optional(),
  state: Joi.string().trim().allow('', null).optional(),
  postal_code: Joi.string().trim().allow('', null).optional(),
  country: Joi.string().trim().default('India'),
  delivery_date: Joi.date().iso().optional(),
  time_slot: Joi.string().trim().max(100).optional(),
})
  .or('phone', 'mobile_number')
  .or('address_line1', 'delivery_address')
  .or('city', 'delivery_city');

const checkoutContactSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  mobile_number: Joi.string().trim().min(8).max(20).optional(),
  phone: Joi.string().trim().min(8).max(20).optional(),
  email: Joi.string().trim().email().required(),
}).or('mobile_number', 'phone');

const checkoutAddressSchema = Joi.object({
  delivery_city: Joi.string().trim().min(2).max(100).optional(),
  city: Joi.string().trim().min(2).max(100).optional(),
  delivery_address: Joi.string().trim().min(3).max(250).optional(),
  address_line1: Joi.string().trim().min(3).max(250).optional(),
  apartment: Joi.string().trim().max(250).allow('', null).optional(),
  address_line2: Joi.string().trim().max(250).allow('', null).optional(),
  landmark: Joi.string().trim().max(250).allow('', null).optional(),
  state: Joi.string().trim().max(100).allow('', null).optional(),
  postal_code: Joi.string().trim().max(20).allow('', null).optional(),
  country: Joi.string().trim().max(100).default('India'),
})
  .or('delivery_city', 'city')
  .or('delivery_address', 'address_line1');

const checkoutScheduleSchema = Joi.object({
  delivery_date: Joi.date().iso().required(),
  time_slot: Joi.string().trim().min(2).max(100).required(),
  cart_item_ids: Joi.array().items(Joi.string().uuid()).optional(),
  coupon_code: Joi.string()
    .trim()
    .uppercase()
    .min(3)
    .max(50)
    .allow('', null)
    .optional(),
  shipping_amount: Joi.number().min(0).default(0).optional(),
  tax_amount: Joi.number().min(0).default(0).optional(),
  customer_note: Joi.string().max(1000).allow('', null).optional(),
});

const checkoutPaySchema = Joi.object({
  payment_method: Joi.string()
    .valid('COD', 'ONLINE')
    .default('ONLINE'),

  simulate_result: Joi.string()
    .valid('SUCCESS', 'FAILED')
    .optional(),

  cart_item_ids: Joi.array().items(Joi.string().uuid()).optional(),

  coupon_code: Joi.string()
    .trim()
    .uppercase()
    .min(3)
    .max(50)
    .allow('', null)
    .optional(),

  shipping_amount: Joi.number().min(0).optional(),
  tax_amount: Joi.number().min(0).optional(),

  shipping_address: addressSchema.optional(),
  billing_address: addressSchema.optional(),

  delivery_date: Joi.date().iso().optional(),
  time_slot: Joi.string().trim().max(100).optional(),

  customer_note: Joi.string()
    .max(1000)
    .allow('', null)
    .optional(),
}).default({});

const placeOrderSchema = Joi.object({
  payment_method: Joi.string()
    .valid('COD', 'ONLINE')
    .required(),

  shipping_address: addressSchema.optional(),

  billing_address: addressSchema.optional(),

  delivery_date: Joi.date().iso().optional(),
  time_slot: Joi.string().trim().max(100).optional(),
  cart_item_ids: Joi.array().items(Joi.string().uuid()).optional(),
  shipping_amount: Joi.number().min(0).optional(),
  tax_amount: Joi.number().min(0).optional(),

  customer_note: Joi.string()
    .max(1000)
    .allow('', null)
    .optional(),

});

const idSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'NOT_DELIVERED',
  'CANCELLED',
  'RETURNED',
];

const orderListSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string()
    .trim()
    .uppercase()
    .valid(...ORDER_STATUSES)
    .optional(),
  payment_status: Joi.string()
    .valid('PENDING', 'PAID', 'FAILED', 'REFUNDED')
    .optional(),
  user_id: Joi.string().uuid().optional(),
  search: Joi.string().trim().max(100).allow('', null).optional(),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .trim()
    .uppercase()
    .valid(...ORDER_STATUSES)
    .required(),
});

const invoiceParamsSchema = Joi.object({
  orderId: Joi.string().uuid().required(),
});

const proceedToCheckoutSchema = Joi.object({
  guest_token: Joi.string().uuid().allow('', null).optional(),

  cart_item_ids: Joi.array()
    .items(Joi.string().uuid())
    .optional(),

  coupon_code: Joi.string()
    .trim()
    .uppercase()
    .min(3)
    .max(50)
    .allow('', null)
    .optional(),

  shipping_amount: Joi.number()
    .min(0)
    .default(0)
    .optional(),

  tax_amount: Joi.number()
    .min(0)
    .default(0)
    .optional(),
}).default({});

module.exports = {
  ORDER_STATUSES,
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
};
