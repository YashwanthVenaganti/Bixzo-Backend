const Joi = require('joi');

const createTemplateSchema = Joi.object({
  name: Joi.string().trim().max(150).required(),
  subject: Joi.string().trim().max(255).required(),
  html_content: Joi.string().min(1).required(),
  text_content: Joi.string().allow('', null),
  status: Joi.string().valid('DRAFT', 'ACTIVE', 'ARCHIVED').default('ACTIVE'),
});

const updateTemplateSchema = Joi.object({
  name: Joi.string().trim().max(150),
  subject: Joi.string().trim().max(255),
  html_content: Joi.string().min(1),
  text_content: Joi.string().allow('', null),
  status: Joi.string().valid('DRAFT', 'ACTIVE', 'ARCHIVED'),
}).min(1);

const templateIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const templateListSchema = Joi.object({
  status: Joi.string().valid('DRAFT', 'ACTIVE', 'ARCHIVED'),
  search: Joi.string().trim().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const sendNewsletterSchema = Joi.object({
  template_id: Joi.string().uuid(),
  subject: Joi.string().trim().max(255).when('template_id', {
    is: Joi.exist(),
    then: Joi.optional(),
    otherwise: Joi.required(),
  }),
  html_content: Joi.string().min(1).when('template_id', {
    is: Joi.exist(),
    then: Joi.optional(),
    otherwise: Joi.required(),
  }),
  text_content: Joi.string().allow('', null),
  subscriber_ids: Joi.array().items(Joi.string().uuid()).min(1),
  test_email: Joi.string().email().max(255),
});

const sendTemplateByIdSchema = Joi.object({
  subject: Joi.string().trim().max(255),
  html_content: Joi.string().min(1),
  text_content: Joi.string().allow('', null),
  subscriber_ids: Joi.array().items(Joi.string().uuid()).min(1),
  test_email: Joi.string().email().max(255),
}).default({});

module.exports = {
  createTemplateSchema,
  updateTemplateSchema,
  templateIdSchema,
  templateListSchema,
  sendNewsletterSchema,
  sendTemplateByIdSchema,
};
