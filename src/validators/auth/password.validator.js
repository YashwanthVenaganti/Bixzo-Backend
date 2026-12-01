const Joi = require('joi');

const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
    'string.pattern.base': 'OTP must be a 6-digit code.',
  }),
  new_password: Joi.string().min(8).max(128).required(),
});

const changePasswordSchema = Joi.object({
  current_password: Joi.string().min(1).max(128).required(),
  new_password: Joi.string().min(8).max(128).required(),
}).custom((value, helpers) => {
  if (value.current_password === value.new_password) {
    return helpers.error('any.invalid');
  }

  return value;
}).messages({
  'any.invalid': 'New password must be different from current password.',
});

module.exports = {
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
};