const Joi = require('joi');

const sendOTPSchema = Joi.object({
  user_id: Joi.string().guid({ version: 'uuidv4' }).required(),
  verification_type: Joi.string()
    .valid('EMAIL', 'PHONE')
    .required(),
});

const verifyOTPSchema = Joi.object({
  user_id: Joi.string().guid({ version: 'uuidv4' }).required(),
  verification_type: Joi.string()
    .valid('EMAIL', 'PHONE')
    .required(),
  code: Joi.string().pattern(/^\d{6}$/).required(),
});

module.exports = {
  sendOTPSchema,
  verifyOTPSchema,
};