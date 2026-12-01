const express = require('express');
const router = express.Router();

const pageController = require('../controllers/page.controller');
const pageSectionController = require('../controllers/page-section.controller');

const { protect } = require('../middlewares/auth.middleware');
const {
  authorizePermission,
} = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  uploadSectionImages,
} = require('../middlewares/cms-upload.middleware');

const {
  pageIdParamSchema,
  sectionParamsSchema,
  sectionImageParamsSchema,
  listSectionsQuerySchema,
  createSectionSchema,
  updateSectionSchema,
  addSectionImagesSchema,
  updateSectionImageSchema,
  parseMultipartJsonFields,
} = require('../validators/page-section.validator');

router.get('/public/homepage', pageController.getPublicHomepage);
router.get('/public/:slug', pageController.getPublicPageBySlug);

router.use(protect);

router.post(
  '/',
  authorizePermission('cms.create'),
  pageController.createPage
);

router.get(
  '/',
  authorizePermission('cms.view'),
  pageController.getAllPages
);

router.get(
  '/:id',
  authorizePermission('cms.view'),
  pageController.getPageById
);

router.put(
  '/:id',
  authorizePermission('cms.update'),
  pageController.updatePage
);

router.delete(
  '/:id',
  authorizePermission('cms.delete'),
  pageController.deletePage
);

router.patch(
  '/:id/publish',
  authorizePermission('cms.publish'),
  pageController.publishPage
);

router.patch(
  '/:id/unpublish',
  authorizePermission('cms.publish'),
  pageController.unpublishPage
);

router.post(
  '/:pageId/sections',
  authorizePermission('cms.update'),
  validate(pageIdParamSchema, 'params'),
  uploadSectionImages.array('images', 20),
  parseMultipartJsonFields,
  validate(createSectionSchema),
  pageSectionController.createSection
);

router.get(
  '/:pageId/sections',
  authorizePermission('cms.view'),
  validate(pageIdParamSchema, 'params'),
  validate(listSectionsQuerySchema, 'query'),
  pageSectionController.getSectionsByPage
);

router.get(
  '/:pageId/sections/:sectionId',
  authorizePermission('cms.view'),
  validate(sectionParamsSchema, 'params'),
  pageSectionController.getSectionById
);

router.put(
  '/:pageId/sections/:sectionId',
  authorizePermission('cms.update'),
  validate(sectionParamsSchema, 'params'),
  uploadSectionImages.array('images', 20),
  parseMultipartJsonFields,
  validate(updateSectionSchema),
  pageSectionController.updateSection
);

router.patch(
  '/:pageId/sections/:sectionId',
  authorizePermission('cms.update'),
  validate(sectionParamsSchema, 'params'),
  uploadSectionImages.array('images', 20),
  parseMultipartJsonFields,
  validate(updateSectionSchema),
  pageSectionController.updateSection
);

router.delete(
  '/:pageId/sections/:sectionId',
  authorizePermission('cms.delete'),
  validate(sectionParamsSchema, 'params'),
  pageSectionController.deleteSection
);

router.post(
  '/:pageId/sections/:sectionId/images',
  authorizePermission('cms.update'),
  validate(sectionParamsSchema, 'params'),
  uploadSectionImages.array('images', 20),
  parseMultipartJsonFields,
  validate(addSectionImagesSchema),
  pageSectionController.addImagesToSection
);

router.patch(
  '/:pageId/sections/:sectionId/images/:imageId',
  authorizePermission('cms.update'),
  validate(sectionImageParamsSchema, 'params'),
  validate(updateSectionImageSchema),
  pageSectionController.updateSectionImage
);

router.delete(
  '/:pageId/sections/:sectionId/images/:imageId',
  authorizePermission('cms.update'),
  validate(sectionImageParamsSchema, 'params'),
  pageSectionController.deleteSectionImage
);

module.exports = router;
