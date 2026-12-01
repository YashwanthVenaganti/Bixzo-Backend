
const Joi = require('joi');

const createEnquirySchema = Joi.object({
  name: Joi.string().trim().max(150).required(),
  email: Joi.string().email().max(255).required(),
  phone: Joi.string().trim().max(20).allow('', null),
  subject: Joi.string().trim().max(200).allow('', null),
  message: Joi.string().trim().min(5).required(),
});

const updateEnquirySchema = Joi.object({
  status: Joi.string()
    .valid('NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'),
  admin_notes: Joi.string().allow('', null),
  assigned_to: Joi.string().uuid().allow(null),
  resolved_at: Joi.date().allow(null),
}).min(1);

const enquiryIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const enquiryListSchema = Joi.object({
  status: Joi.string().valid(
    'NEW',
    'IN_PROGRESS',
    'RESOLVED',
    'CLOSED'
  ),
  search: Joi.string().trim().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
  createEnquirySchema,
  updateEnquirySchema,
  enquiryIdSchema,
  enquiryListSchema,
};
