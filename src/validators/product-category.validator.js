const Joi = require('joi');

const createCategorySchema = Joi.object({
  parent_id: Joi.string()
    .guid({ version: ['uuidv4', 'uuidv5'] })
    .allow(null)
    .optional(),

  name: Joi.string()
    .trim()
    .min(2)
    .max(150)
    .required(),

  slug: Joi.string()
    .trim()
    .lowercase()
    .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(180)
    .allow('', null)
    .optional(),

  description: Joi.string()
    .allow('', null)
    .optional(),

  display_order: Joi.number()
    .integer()
    .min(0)
    .default(0),

  is_active: Joi.boolean()
    .default(true),
});

const updateCategorySchema = Joi.object({
  parent_id: Joi.string()
    .guid({ version: ['uuidv4', 'uuidv5'] })
    .allow(null)
    .optional(),

  name: Joi.string()
    .trim()
    .min(2)
    .max(150)
    .optional(),

  slug: Joi.string()
    .trim()
    .lowercase()
    .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(180)
    .optional(),

  description: Joi.string()
    .allow('', null)
    .optional(),

  display_order: Joi.number()
    .integer()
    .min(0)
    .optional(),

  is_active: Joi.boolean()
    .optional(),
}).min(1);

const categoryIdSchema = Joi.object({
  id: Joi.string()
    .guid({ version: ['uuidv4', 'uuidv5'] })
    .required(),
});

const getAllCategoriesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().allow('').optional(),
  is_active: Joi.boolean().optional(),
  parent_id: Joi.alternatives()
    .try(Joi.string().uuid(), Joi.string().valid('null', ''))
    .allow(null)
    .optional(),
});

module.exports = {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  getAllCategoriesSchema,
};
