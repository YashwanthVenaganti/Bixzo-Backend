
'use strict';

const Joi = require('joi');

const registerSchema = Joi.object({
    first_name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required(),

    last_name: Joi.string()
        .trim()
        .allow('', null)
        .optional(),

    email: Joi.string()
        .trim()
        .email()
        .required(),

    phone: Joi.string()
        .trim()
        .allow('', null)
        .optional(),

    password: Joi.string()
        .min(8)
        .required(),

    account_type: Joi.string()
        .valid('CUSTOMER', 'ADMIN', 'SUPER_ADMIN')
        .default('CUSTOMER'),
});

const loginSchema = Joi.object({
    identifier: Joi.string()
        .trim()
        .required()
        .messages({
            'string.empty': 'Email or phone number is required',
            'any.required': 'Email or phone number is required',
        }),

    password: Joi.string()
        .required()
        .messages({
            'string.empty': 'Password is required',
            'any.required': 'Password is required',
        }),

    device_type: Joi.string()
        .valid('DESKTOP', 'MOBILE', 'TABLET', 'OTHER')
        .optional(),

    guest_token: Joi.string().uuid().allow('', null).optional(),
});

module.exports = {
    registerSchema,
    loginSchema,
};
