'use strict';

const Joi = require('joi');

const productIdSchema = Joi.object({
    id: Joi.string()
        .guid({ version: ['uuidv4', 'uuidv5'] })
        .required(),
});

const createProductSchema = Joi.object({
    category_id: Joi.string()
        .guid({ version: ['uuidv4', 'uuidv5'] })
        .required(),

    name: Joi.string().trim().min(2).max(200).required(),
    slug: Joi.string().trim().max(220).allow('', null),
    sku: Joi.string().trim().max(100).required(),

    short_description: Joi.string().max(500).allow('', null),
    description: Joi.string().allow('', null),

    base_price: Joi.number().min(0).required(),
    sale_price: Joi.number().min(0).allow(null, ''),
    tax_percentage: Joi.number().min(0).max(100).default(0),

    product_type: Joi.string()
        .valid('READY_MADE', 'CUSTOMIZABLE')
        .default('READY_MADE'),

    status: Joi.string()
        .valid('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED')
        .default('DRAFT'),

    is_featured: Joi.boolean().default(false),
    is_bestseller: Joi.boolean().default(false),
    is_new_arrival: Joi.boolean().default(false),

    weight: Joi.number().min(0).allow(null, ''),
    weight_unit: Joi.string().max(20).default('GRAM'),
    dimensions: Joi.object().unknown(true).allow(null),

    minimum_order_quantity: Joi.number().integer().min(1).default(1),
    maximum_order_quantity: Joi.number().integer().min(1).allow(null, ''),

    meta_title: Joi.string().max(200).allow('', null),
    meta_description: Joi.string().max(500).allow('', null),
    meta_keywords: Joi.string().allow('', null),
});

const updateProductSchema = Joi.object({
    category_id: Joi.string()
        .guid({ version: ['uuidv4', 'uuidv5'] }),

    name: Joi.string().trim().min(2).max(200),
    slug: Joi.string().trim().max(220).allow('', null),
    sku: Joi.string().trim().max(100),

    short_description: Joi.string().max(500).allow('', null),
    description: Joi.string().allow('', null),

    base_price: Joi.number().min(0),
    sale_price: Joi.number().min(0).allow(null, ''),
    tax_percentage: Joi.number().min(0).max(100),

    product_type: Joi.string().valid('READY_MADE', 'CUSTOMIZABLE'),
    status: Joi.string().valid('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED'),

    is_featured: Joi.boolean(),
    is_bestseller: Joi.boolean(),
    is_new_arrival: Joi.boolean(),

    weight: Joi.number().min(0).allow(null, ''),
    weight_unit: Joi.string().max(20),
    dimensions: Joi.object().unknown(true).allow(null),

    minimum_order_quantity: Joi.number().integer().min(1),
    maximum_order_quantity: Joi.number().integer().min(1).allow(null, ''),

    meta_title: Joi.string().max(200).allow('', null),
    meta_description: Joi.string().max(500).allow('', null),
    meta_keywords: Joi.string().allow('', null),

    remove_image_ids: Joi.alternatives().try(
        Joi.array().items(
            Joi.string().guid({ version: ['uuidv4', 'uuidv5'] })
        ),
        Joi.string()
    ),
}).min(1);

const updateProductStatusSchema = Joi.object({
    status: Joi.string()
        .valid('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED')
        .required(),
});

const getProductsSchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().trim().allow(''),
    category_id: Joi.string().guid({ version: ['uuidv4', 'uuidv5'] }),
    status: Joi.string().valid('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED'),
    product_type: Joi.string().valid('READY_MADE', 'CUSTOMIZABLE'),
    featured: Joi.string().valid('true', 'false'),
});

module.exports = {
    productIdSchema,
    createProductSchema,
    updateProductSchema,
    updateProductStatusSchema,
    getProductsSchema,
};