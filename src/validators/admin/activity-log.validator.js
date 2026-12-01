
const Joi = require('joi');

const activityLogIdSchema = Joi.object({
  id: Joi.string().guid({ version: 'uuidv4' }).required(),
});

const activityLogListSchema = Joi.object({
  admin_user_id: Joi.string().guid({ version: 'uuidv4' }).optional(),
  action: Joi.string().trim().max(150).optional(),
  module: Joi.string().trim().max(100).optional(),
  entity_type: Joi.string().trim().max(100).optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().min(Joi.ref('from')).optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
  activityLogIdSchema,
  activityLogListSchema,
};
