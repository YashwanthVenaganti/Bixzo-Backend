const Joi = require('joi');

const socialMediaIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const listSocialMediaQuerySchema = Joi.object({
  is_active: Joi.boolean(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const createSocialMediaSchema = Joi.object({
  href: Joi.string()
    .trim()
    .uri({ scheme: ['http', 'https'] })
    .max(1000)
    .required(),
  display_order: Joi.number().integer().min(0).default(0),
  is_active: Joi.boolean().default(true),
});

const updateSocialMediaSchema = Joi.object({
  href: Joi.string()
    .trim()
    .uri({ scheme: ['http', 'https'] })
    .max(1000),
  display_order: Joi.number().integer().min(0),
  is_active: Joi.boolean(),
}).default({});

module.exports = {
  socialMediaIdParamSchema,
  listSocialMediaQuerySchema,
  createSocialMediaSchema,
  updateSocialMediaSchema,
};
