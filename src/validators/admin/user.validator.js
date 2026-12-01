'use strict';

const Joi = require('joi');
const { VALID_SIDEBAR_KEYS } = require('../../config/sidebar-permissions');

const sidebarKeysSchema = Joi.array()
  .items(Joi.string().valid(...VALID_SIDEBAR_KEYS))
  .unique();

const createUserSchema = Joi.object({
  first_name: Joi.string().trim().min(1).max(100).required(),
  last_name: Joi.string().trim().max(100).allow('', null).optional(),
  email: Joi.string().trim().lowercase().email().max(255).required(),
  phone: Joi.string().trim().max(20).allow('', null).optional(),
  password: Joi.string().min(8).max(128).optional(),
  account_type: Joi.string()
    .valid('CUSTOMER', 'ADMIN', 'STAFF')
    .optional(),
  status: Joi.string().valid('PENDING', 'ACTIVE', 'SUSPENDED').default('ACTIVE'),
  role_id: Joi.string().guid({ version: 'uuidv4' }).optional(),
  role_ids: Joi.array()
    .items(Joi.string().guid({ version: 'uuidv4' }))
    .unique()
    .optional(),
  permission_ids: Joi.array()
    .items(Joi.string().guid({ version: 'uuidv4' }))
    .unique()
    .optional(),
  sidebar_keys: sidebarKeysSchema.optional(),
  send_credentials_email: Joi.boolean().default(true),
});

const updateUserSchema = Joi.object({
  first_name: Joi.string().trim().min(1).max(100),
  last_name: Joi.string().trim().max(100).allow('', null),
  email: Joi.string().trim().lowercase().email().max(255),
  phone: Joi.string().trim().max(20).allow('', null),
  password: Joi.string().min(8).max(128),
  account_type: Joi.string().valid('CUSTOMER', 'ADMIN', 'STAFF'),
  status: Joi.string().valid('PENDING', 'ACTIVE', 'SUSPENDED'),
}).min(1);

const userListSchema = Joi.object({
  search: Joi.string().trim().allow('', null).optional(),
  account_type: Joi.string()
    .valid('CUSTOMER', 'ADMIN', 'SUPER_ADMIN', 'STAFF')
    .optional(),
  status: Joi.string().valid('PENDING', 'ACTIVE', 'SUSPENDED').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const userIdParamSchema = Joi.object({
  id: Joi.string().guid({ version: 'uuidv4' }).required(),
});

const assignUserPermissionsSchema = Joi.object({
  permission_ids: Joi.array()
    .items(Joi.string().guid({ version: 'uuidv4' }))
    .unique()
    .default([]),
  sidebar_keys: sidebarKeysSchema.default([]),
  replace: Joi.boolean().default(false),
}).custom((value, helpers) => {
  if (
    !value.replace &&
    value.permission_ids.length === 0 &&
    value.sidebar_keys.length === 0
  ) {
    return helpers.error('any.custom');
  }
  return value;
}).messages({
  'any.custom': 'Provide at least one permission_id or sidebar_key.',
});

const userPermissionParamsSchema = Joi.object({
  userId: Joi.string().guid({ version: 'uuidv4' }).required(),
  permissionId: Joi.string().guid({ version: 'uuidv4' }).required(),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  userListSchema,
  userIdParamSchema,
  assignUserPermissionsSchema,
  userPermissionParamsSchema,
};
