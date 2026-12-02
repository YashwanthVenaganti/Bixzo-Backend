const { rateLimit } = require('express-rate-limit');

const isProduction = process.env.NODE_ENV === 'production';

// Optional bypass flag if you want to disable rate limiting during load/QA testing
const skipRateLimit = () => process.env.DISABLE_RATE_LIMIT === 'true';

const generalLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  limit: Number(process.env.RATE_LIMIT_MAX) || (isProduction ? 2000 : 10000),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: skipRateLimit,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

const authLimiter = rateLimit({
  windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  limit: Number(process.env.AUTH_RATE_LIMIT_MAX) || (isProduction ? 50 : 500),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Only count failed login/auth attempts
  skip: skipRateLimit,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
};