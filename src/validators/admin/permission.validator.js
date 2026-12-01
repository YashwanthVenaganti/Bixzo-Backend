
const Joi = require('joi');

const permissionIdSchema = Joi.object({
  id: Joi.string().guid({ version: 'uuidv4' }).required(),
});

const permissionListSchema = Joi.object({
  search: Joi.string().trim().max(100).optional(),
  module: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
});

module.exports = {
  permissionIdSchema,
  permissionListSchema,
};
