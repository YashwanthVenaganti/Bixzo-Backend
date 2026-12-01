const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth/auth.controller');
const verificationController = require('../controllers/auth/verification.controller');
const passwordController = require('../controllers/auth/password.controller');
const addressController = require('../controllers/auth/address.controller');
const sessionController = require('../controllers/auth/session.controller');

const { protect } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { authLimiter } = require('../middlewares/rate-limit.middleware');

const {
  registerSchema,
  loginSchema,
} = require('../validators/auth/auth.validator');

const {
  sendOTPSchema,
  verifyOTPSchema,
} = require('../validators/auth/verification.validator');

const {
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require('../validators/auth/password.validator');

const {
  createAddressSchema,
  updateAddressSchema,
  addressIdSchema,
} = require('../validators/auth/address.validator');

const {
  sessionIdSchema,
} = require('../validators/auth/session.validator');

router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  authController.login
);

router.post(
  '/refresh-token',
  authLimiter,
  authController.refreshToken
);

router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  passwordController.forgotPassword
);

router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  passwordController.resetPassword
);

router.post(
  '/verification/send-otp',
  authLimiter,
  validate(sendOTPSchema),
  verificationController.sendOTP
);

router.post(
  '/verification/verify-otp',
  authLimiter,
  validate(verifyOTPSchema),
  verificationController.verifyOTP
);

router.use(protect);

router.post(
  '/logout',
  authController.logout
);

router.get(
  '/me',
  authController.getMe
);

router.get(
  '/sidebar',
  authController.getMySidebar
);

router.put(
  '/change-password',
  validate(changePasswordSchema),
  passwordController.changePassword
);

router.post(
  '/addresses',
  validate(createAddressSchema),
  addressController.createAddress
);

router.get(
  '/addresses',
  addressController.getAddresses
);

router.get(
  '/addresses/:id',
  validate(addressIdSchema, 'params'),
  addressController.getAddressById
);

router.put(
  '/addresses/:id',
  validate(addressIdSchema, 'params'),
  validate(updateAddressSchema),
  addressController.updateAddress
);

router.patch(
  '/addresses/:id/default',
  validate(addressIdSchema, 'params'),
  addressController.setDefaultAddress
);

router.delete(
  '/addresses/:id',
  validate(addressIdSchema, 'params'),
  addressController.deleteAddress
);

router.get(
  '/sessions',
  sessionController.getActiveSessions
);

router.get(
  '/sessions/:id',
  validate(sessionIdSchema, 'params'),
  sessionController.getSessionById
);

router.delete(
  '/sessions/:id',
  validate(sessionIdSchema, 'params'),
  sessionController.revokeSession
);

router.post(
  '/sessions/revoke-others',
  sessionController.revokeOtherSessions
);

router.post(
  '/sessions/revoke-all',
  sessionController.revokeAllSessions
);

module.exports = router;
