const Joi = require('joi');

const testimonialIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const listTestimonialsQuerySchema = Joi.object({
  search: Joi.string().trim().allow(''),
  is_active: Joi.boolean(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const createTestimonialSchema = Joi.object({
  testimonial: Joi.string().trim().min(2).required(),
  customer_name: Joi.string().trim().min(2).max(150).required(),
  organization: Joi.string().trim().max(200).allow('', null),
  display_order: Joi.number().integer().min(0).default(0),
  is_active: Joi.boolean().default(true),
});

const updateTestimonialSchema = Joi.object({
  testimonial: Joi.string().trim().min(2),
  customer_name: Joi.string().trim().min(2).max(150),
  organization: Joi.string().trim().max(200).allow('', null),
  display_order: Joi.number().integer().min(0),
  is_active: Joi.boolean(),
}).min(1);

module.exports = {
  testimonialIdParamSchema,
  listTestimonialsQuerySchema,
  createTestimonialSchema,
  updateTestimonialSchema,
};
