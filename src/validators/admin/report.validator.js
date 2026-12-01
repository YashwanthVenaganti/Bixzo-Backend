
'use strict';

const Joi = require('joi');

const isValidDateOnly = (value, helpers) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        return helpers.error('date.invalid');
    }

    return value;
};

const dateSchema = Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .custom(isValidDateOnly)
    .messages({
        'string.pattern.base': 'Date must use YYYY-MM-DD format.',
        'date.invalid': 'Please provide a valid calendar date.',
    });

const dashboardQuerySchema = Joi.object({
    from: dateSchema.optional(),
    to: dateSchema.optional(),

    groupBy: Joi.string()
        .valid('day', 'month', 'year')
        .default('month'),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(50)
        .default(10),

    page: Joi.number()
        .integer()
        .min(1)
        .default(1),
})
    .custom((value, helpers) => {
        if (value.from && value.to && value.from > value.to) {
            return helpers.error('date.range');
        }

        return value;
    })
    .messages({
        'date.range': '"from" must be before or equal to "to".',
    });

const paginationSchema = Joi.object({
    page: Joi.number()
        .integer()
        .min(1)
        .default(1),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(20),

    search: Joi.string()
        .trim()
        .allow('', null)
        .optional(),

    warehouse_id: Joi.string().uuid().optional(),

    product_type: Joi.string()
        .valid('ALL', 'PRODUCT', 'PRODUCT_BOX', 'MIXZO_PRODUCT')
        .optional(),

    stock_status: Joi.string()
        .valid('ALL', 'IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK')
        .optional(),
});

const customerIdSchema = Joi.object({
    id: Joi.string()
        .guid({ version: ['uuidv4', 'uuidv5'] })
        .required()
        .messages({
            'string.guid': 'Customer ID must be a valid UUID.',
            'any.required': 'Customer ID is required.',
        }),
});

module.exports = {
    dashboardQuerySchema,
    paginationSchema,
    customerIdSchema,
};
