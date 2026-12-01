const Joi = require('joi');

const addressFields = {
  address_type: Joi.string()
    .valid('HOME', 'WORK', 'OTHER')
    .default('HOME'),

  full_name: Joi.string().trim().min(2).max(150),

  phone: Joi.string()
    .trim()
    .pattern(/^\+?[1-9]\d{7,14}$/),

  address_line_1: Joi.string().trim().min(3).max(255),

  address_line_2: Joi.string().trim().max(255).allow('', null),

  landmark: Joi.string().trim().max(255).allow('', null),

  city: Joi.string().trim().min(2).max(100),

  state: Joi.string().trim().min(2).max(100),

  country: Joi.string().trim().min(2).max(100).default('India'),

  postal_code: Joi.string().trim().min(3).max(20),

  is_default: Joi.boolean(),
};

const createAddressSchema = Joi.object({
  ...addressFields,
  full_name: addressFields.full_name.required(),
  phone: addressFields.phone.required(),
  address_line_1: addressFields.address_line_1.required(),
  city: addressFields.city.required(),
  state: addressFields.state.required(),
  postal_code: addressFields.postal_code.required(),
});

const updateAddressSchema = Joi.object({
  ...addressFields,
}).min(1);

const addressIdSchema = Joi.object({
  id: Joi.string().guid({ version: 'uuidv4' }).required(),
});

module.exports = {
  createAddressSchema,
  updateAddressSchema,
  addressIdSchema,
};