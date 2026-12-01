const express = require('express');
const router = express.Router();

const socialMediaController = require('../controllers/social-media.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  uploadSocialMediaImage,
} = require('../middlewares/social-media-upload.middleware');

const {
  socialMediaIdParamSchema,
  listSocialMediaQuerySchema,
  createSocialMediaSchema,
  updateSocialMediaSchema,
} = require('../validators/social-media.validator');

router.get(
  '/public',
  validate(listSocialMediaQuerySchema, 'query'),
  socialMediaController.getPublicSocialMedia
);

router.get(
  '/public/:id',
  validate(socialMediaIdParamSchema, 'params'),
  socialMediaController.getPublicSocialMediaById
);

router.use(protect);

router.post(
  '/',
  authorizePermission('cms.create'),
  uploadSocialMediaImage.single('image'),
  validate(createSocialMediaSchema),
  socialMediaController.createSocialMedia
);

router.get(
  '/',
  authorizePermission('cms.view'),
  validate(listSocialMediaQuerySchema, 'query'),
  socialMediaController.getAllSocialMedia
);

router.get(
  '/:id',
  authorizePermission('cms.view'),
  validate(socialMediaIdParamSchema, 'params'),
  socialMediaController.getSocialMediaById
);

router.put(
  '/:id',
  authorizePermission('cms.update'),
  validate(socialMediaIdParamSchema, 'params'),
  uploadSocialMediaImage.single('image'),
  validate(updateSocialMediaSchema),
  socialMediaController.updateSocialMedia
);

router.patch(
  '/:id',
  authorizePermission('cms.update'),
  validate(socialMediaIdParamSchema, 'params'),
  uploadSocialMediaImage.single('image'),
  validate(updateSocialMediaSchema),
  socialMediaController.updateSocialMedia
);

router.delete(
  '/:id',
  authorizePermission('cms.delete'),
  validate(socialMediaIdParamSchema, 'params'),
  socialMediaController.deleteSocialMedia
);

module.exports = router;
