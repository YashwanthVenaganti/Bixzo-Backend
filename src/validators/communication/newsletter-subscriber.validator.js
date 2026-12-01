
const Joi = require('joi');

const subscribeSchema = Joi.object({
  email: Joi.string().email().max(255).required(),
});

const subscriberIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const subscriberListSchema = Joi.object({
  status: Joi.string().valid(
    'SUBSCRIBED',
    'UNSUBSCRIBED'
  ),
  search: Joi.string().trim().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
  subscribeSchema,
  subscriberIdSchema,
  subscriberListSchema,
};
