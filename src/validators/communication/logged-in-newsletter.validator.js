const Joi = require('joi');

const loggedInUserListSchema = Joi.object({
  account_type: Joi.string().valid('CUSTOMER', 'ADMIN', 'SUPER_ADMIN', 'STAFF'),
  search: Joi.string().trim().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const sendLoggedInNewsletterSchema = Joi.object({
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
  user_ids: Joi.array().items(Joi.string().uuid()).min(1),
  account_type: Joi.string().valid('CUSTOMER', 'ADMIN', 'SUPER_ADMIN', 'STAFF'),
  include_subscribers: Joi.boolean().default(false),
  exclude_unsubscribed: Joi.boolean().default(true),
  test_email: Joi.string().email().max(255),
});

const sendTemplateToLoggedInSchema = Joi.object({
  subject: Joi.string().trim().max(255),
  html_content: Joi.string().min(1),
  text_content: Joi.string().allow('', null),
  user_ids: Joi.array().items(Joi.string().uuid()).min(1),
  account_type: Joi.string().valid('CUSTOMER', 'ADMIN', 'SUPER_ADMIN', 'STAFF'),
  include_subscribers: Joi.boolean().default(false),
  exclude_unsubscribed: Joi.boolean().default(true),
  test_email: Joi.string().email().max(255),
}).default({});

const templateIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

module.exports = {
  loggedInUserListSchema,
  sendLoggedInNewsletterSchema,
  sendTemplateToLoggedInSchema,
  templateIdParamSchema,
};
