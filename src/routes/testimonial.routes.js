const express = require('express');
const router = express.Router();

const testimonialController = require('../controllers/testimonial.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
  testimonialIdParamSchema,
  listTestimonialsQuerySchema,
  createTestimonialSchema,
  updateTestimonialSchema,
} = require('../validators/testimonial.validator');

router.get(
  '/public',
  validate(listTestimonialsQuerySchema, 'query'),
  testimonialController.getPublicTestimonials
);

router.get(
  '/public/:id',
  validate(testimonialIdParamSchema, 'params'),
  testimonialController.getPublicTestimonialById
);

router.use(protect);

router.post(
  '/',
  authorizePermission('cms.create'),
  validate(createTestimonialSchema),
  testimonialController.createTestimonial
);

router.get(
  '/',
  authorizePermission('cms.view'),
  validate(listTestimonialsQuerySchema, 'query'),
  testimonialController.getAllTestimonials
);

router.get(
  '/:id',
  authorizePermission('cms.view'),
  validate(testimonialIdParamSchema, 'params'),
  testimonialController.getTestimonialById
);

router.put(
  '/:id',
  authorizePermission('cms.update'),
  validate(testimonialIdParamSchema, 'params'),
  validate(updateTestimonialSchema),
  testimonialController.updateTestimonial
);

router.patch(
  '/:id',
  authorizePermission('cms.update'),
  validate(testimonialIdParamSchema, 'params'),
  validate(updateTestimonialSchema),
  testimonialController.updateTestimonial
);

router.delete(
  '/:id',
  authorizePermission('cms.delete'),
  validate(testimonialIdParamSchema, 'params'),
  testimonialController.deleteTestimonial
);

module.exports = router;
