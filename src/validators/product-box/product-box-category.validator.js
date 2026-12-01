const Joi = require('joi');

const categoryIdSchema = Joi.object({
    id: Joi.string().uuid().required(),
});

const slugSchema = Joi.string()
    .trim()
    .lowercase()
    .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(180)
    .allow('', null)
    .optional();

const createCategorySchema = Joi.object({
    name: Joi.string().trim().min(2).max(150).required(),

    slug: slugSchema,

    parent_id: Joi.string().uuid().allow(null).optional(),

    description: Joi.string().allow('', null).optional(),

    display_order: Joi.number().integer().min(0).default(0),

    is_active: Joi.boolean().default(true),
});

const updateCategorySchema = Joi.object({
    name: Joi.string().trim().min(2).max(150).optional(),

    slug: slugSchema,

    parent_id: Joi.string().uuid().allow(null).optional(),

    description: Joi.string().allow('', null).optional(),

    display_order: Joi.number().integer().min(0).optional(),

    is_active: Joi.boolean().optional(),
}).min(1);

const listCategoriesSchema = Joi.object({
    search: Joi.string().allow('').optional(),

    parent_id: Joi.alternatives()
        .try(Joi.string().uuid(), Joi.string().valid('null', ''))
        .allow(null)
        .optional(),

    is_active: Joi.boolean().optional(),
});

module.exports = {
    categoryIdSchema,
    createCategorySchema,
    updateCategorySchema,
    listCategoriesSchema,
};