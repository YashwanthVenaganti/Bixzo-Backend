const express = require('express');
const router = express.Router();

const loggedInNewsletterController = require(
  '../controllers/communication/logged-in-newsletter.controller'
);
const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
  loggedInUserListSchema,
  sendLoggedInNewsletterSchema,
  sendTemplateToLoggedInSchema,
  templateIdParamSchema,
} = require('../validators/communication/logged-in-newsletter.validator');

router.get(
  '/logged-in-users',
  protect,
  authorizePermission('admin.newsletter.view'),
  validate(loggedInUserListSchema, 'query'),
  loggedInNewsletterController.getLoggedInUsers
);

router.post(
  '/send-logged-in',
  protect,
  authorizePermission('admin.newsletter.update'),
  validate(sendLoggedInNewsletterSchema),
  loggedInNewsletterController.sendNewsletterToLoggedInUsers
);

router.post(
  '/templates/:id/send-logged-in',
  protect,
  authorizePermission('admin.newsletter.update'),
  validate(templateIdParamSchema, 'params'),
  validate(sendTemplateToLoggedInSchema),
  loggedInNewsletterController.sendTemplateByIdToLoggedInUsers
);

module.exports = router;
