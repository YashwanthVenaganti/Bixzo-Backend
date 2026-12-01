const express = require('express');
const router = express.Router();

const enquiryController = require(
  '../controllers/communication/contact-enquiry.controller'
);
const subscriberController = require(
  '../controllers/communication/newsletter-subscriber.controller'
);
const newsletterTemplateController = require(
  '../controllers/communication/newsletter-template.controller'
);

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require(
  '../middlewares/permission.middleware'
);
const { validate } = require('../middlewares/validate.middleware');

const {
  createEnquirySchema,
  updateEnquirySchema,
  enquiryIdSchema,
  enquiryListSchema,
} = require('../validators/communication/contact-enquiry.validator');

const {
  subscribeSchema,
  subscriberIdSchema,
  subscriberListSchema,
} = require('../validators/communication/newsletter-subscriber.validator');

const {
  createTemplateSchema,
  updateTemplateSchema,
  templateIdSchema,
  templateListSchema,
  sendNewsletterSchema,
  sendTemplateByIdSchema,
} = require('../validators/communication/newsletter-template.validator');

router.post(
  '/enquiries',
  validate(createEnquirySchema),
  enquiryController.createEnquiry
);

router.post(
  '/newsletter/subscribe',
  validate(subscribeSchema),
  subscriberController.subscribe
);

router.use(protect);

router.get(
  '/enquiries',
  authorizePermission('admin.enquiries.view'),
  validate(enquiryListSchema, 'query'),
  enquiryController.getAllEnquiries
);

router.get(
  '/enquiries/:id',
  authorizePermission('admin.enquiries.view'),
  validate(enquiryIdSchema, 'params'),
  enquiryController.getEnquiryById
);

router.patch(
  '/enquiries/:id',
  authorizePermission('admin.enquiries.update'),
  validate(enquiryIdSchema, 'params'),
  validate(updateEnquirySchema),
  enquiryController.updateEnquiry
);

router.delete(
  '/enquiries/:id',
  authorizePermission('admin.enquiries.delete'),
  validate(enquiryIdSchema, 'params'),
  enquiryController.deleteEnquiry
);

router.get(
  '/newsletter/subscribers',
  authorizePermission('admin.newsletter.view'),
  validate(subscriberListSchema, 'query'),
  subscriberController.getAllSubscribers
);

router.get(
  '/newsletter/subscribers/:id',
  authorizePermission('admin.newsletter.view'),
  validate(subscriberIdSchema, 'params'),
  subscriberController.getSubscriberById
);

router.patch(
  '/newsletter/subscribers/:id/unsubscribe',
  authorizePermission('admin.newsletter.update'),
  validate(subscriberIdSchema, 'params'),
  subscriberController.unsubscribe
);

router.delete(
  '/newsletter/subscribers/:id',
  authorizePermission('admin.newsletter.delete'),
  validate(subscriberIdSchema, 'params'),
  subscriberController.deleteSubscriber
);

router.post(
  '/newsletter/templates',
  authorizePermission('admin.newsletter.update'),
  validate(createTemplateSchema),
  newsletterTemplateController.createTemplate
);

router.get(
  '/newsletter/templates',
  authorizePermission('admin.newsletter.view'),
  validate(templateListSchema, 'query'),
  newsletterTemplateController.getAllTemplates
);

router.get(
  '/newsletter/templates/:id',
  authorizePermission('admin.newsletter.view'),
  validate(templateIdSchema, 'params'),
  newsletterTemplateController.getTemplateById
);

router.patch(
  '/newsletter/templates/:id',
  authorizePermission('admin.newsletter.update'),
  validate(templateIdSchema, 'params'),
  validate(updateTemplateSchema),
  newsletterTemplateController.updateTemplate
);

router.delete(
  '/newsletter/templates/:id',
  authorizePermission('admin.newsletter.delete'),
  validate(templateIdSchema, 'params'),
  newsletterTemplateController.deleteTemplate
);

router.post(
  '/newsletter/templates/:id/send',
  authorizePermission('admin.newsletter.update'),
  validate(templateIdSchema, 'params'),
  validate(sendTemplateByIdSchema),
  newsletterTemplateController.sendTemplateById
);

router.post(
  '/newsletter/send',
  authorizePermission('admin.newsletter.update'),
  validate(sendNewsletterSchema),
  newsletterTemplateController.sendNewsletter
);

module.exports = router;
