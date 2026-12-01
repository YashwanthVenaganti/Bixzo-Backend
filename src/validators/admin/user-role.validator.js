
const Joi = require('joi');

const userIdSchema = Joi.object({
  userId: Joi.string().guid({ version: 'uuidv4' }).required(),
});

const userRoleParamsSchema = Joi.object({
  userId: Joi.string().guid({ version: 'uuidv4' }).required(),
  roleId: Joi.string().guid({ version: 'uuidv4' }).required(),
});

const assignUserRoleSchema = Joi.object({
  role_id: Joi.string().guid({ version: 'uuidv4' }).required(),
});

module.exports = {
  userIdSchema,
  userRoleParamsSchema,
  assignUserRoleSchema,
};
