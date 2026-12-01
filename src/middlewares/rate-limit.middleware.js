
const { rateLimit } = require('express-rate-limit');
const isProduction = process.env.NODE_ENV === 'production';

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: isProduction ? 10 : 100,

    standardHeaders: 'draft-7',
    legacyHeaders: false,

    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again later.',
    },
});

module.exports = {
  generalLimiter,
  authLimiter,
};
