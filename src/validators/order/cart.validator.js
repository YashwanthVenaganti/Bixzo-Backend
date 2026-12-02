
const Joi = require('joi');

const addCartItemSchema = Joi.object({
  item_type: Joi.string()
    .valid(
      'BIXZO_PRODUCT',
      'PRODUCT_BOX',
      'MIXZO_PRODUCT',
      'MIXZO_CUSTOM_BOX'
    )
    .required(),

  reference_id: Joi.string().uuid().required(),

  quantity: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(1),

  guest_token: Joi.string().uuid().allow('', null).optional(),
});

const updateCartItemSchema = Joi.object({
  quantity: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .required(),

  guest_token: Joi.string().uuid().allow('', null).optional(),
});

const cartItemParamsSchema = Joi.object({
  itemId: Joi.string().uuid().required(),
});

module.exports = {
  addCartItemSchema,
  updateCartItemSchema,
  cartItemParamsSchema,
};
