const Joi = require('joi');

const sessionIdSchema = Joi.object({
  id: Joi.string().guid({ version: 'uuidv4' }).required(),
});

module.exports = {
  sessionIdSchema,
};