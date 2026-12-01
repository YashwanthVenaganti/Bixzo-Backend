
const Joi = require('joi');

const createPageSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).required(),

  slug: Joi.string()
    .trim()
    .lowercase()
    .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(200)
    .required(),

  page_type: Joi.string()
    .valid('HOME', 'ABOUT', 'CONTACT', 'STANDARD', 'CUSTOM')
    .default('STANDARD'),

  description: Joi.string().allow('', null),

  is_homepage: Joi.boolean().default(false),
});

const updatePageSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200),

  slug: Joi.string()
    .trim()
    .lowercase()
    .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(200),

  page_type: Joi.string()
    .valid('HOME', 'ABOUT', 'CONTACT', 'STANDARD', 'CUSTOM'),

  description: Joi.string().allow('', null),

  is_homepage: Joi.boolean(),

  status: Joi.string().valid('DRAFT', 'PUBLISHED', 'ARCHIVED'),
})
  .min(1);

const validateCreatePage = (data) =>
  createPageSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

const validateUpdatePage = (data) =>
  updatePageSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

module.exports = {
  validateCreatePage,
  validateUpdatePage,
};
