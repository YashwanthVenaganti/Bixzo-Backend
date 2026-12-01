
const Joi = require('joi');
const { VALID_SIDEBAR_KEYS } = require('../../config/sidebar-permissions');

const sidebarKeysSchema = Joi.array()
  .items(Joi.string().valid(...VALID_SIDEBAR_KEYS))
  .unique();

const createRoleSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  code: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z][A-Z0-9_]*$/)
    .max(50)
    .required(),
  description: Joi.string().trim().allow('', null).optional(),
  is_active: Joi.boolean().optional(),
  permission_ids: Joi.array()
    .items(Joi.string().guid({ version: 'uuidv4' }))
    .unique()
    .optional(),
  sidebar_keys: sidebarKeysSchema.optional(),
});

const updateRoleSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  code: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z][A-Z0-9_]*$/)
    .max(50),
  description: Joi.string().trim().allow('', null),
  is_active: Joi.boolean(),
}).min(1);

const roleIdSchema = Joi.object({
  id: Joi.string().guid({ version: 'uuidv4' }).required(),
});

const roleListSchema = Joi.object({
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

const assignPermissionsSchema = Joi.object({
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

const rolePermissionParamsSchema = Joi.object({
  id: Joi.string().guid({ version: 'uuidv4' }).required(),
  permissionId: Joi.string().guid({ version: 'uuidv4' }).required(),
});

module.exports = {
  createRoleSchema,
  updateRoleSchema,
  roleIdSchema,
  roleListSchema,
  assignPermissionsSchema,
  rolePermissionParamsSchema,
};
