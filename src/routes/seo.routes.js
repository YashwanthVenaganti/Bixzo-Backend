const express = require('express');

const router = express.Router();

const seoController = require('../controllers/seo/seo.controller');

const { protect } = require('../middlewares/auth.middleware');

const { authorizePermission } = require('../middlewares/permission.middleware');

const { validate } = require('../middlewares/validate.middleware');

const {
  createSeoSchema,
  updateSeoSchema,
  upsertSeoSchema,
  updateSeoStatusSchema,
  seoIdSchema,
  seoEntityTypeParamSchema,
  seoEntityParamsSchema,
  listSeoSchema,
} = require('../validators/seo/seo.validator');

router.get(
  '/public/:entityType',
  validate(seoEntityTypeParamSchema, 'params'),
  seoController.getPublicSeoByEntityType
);

router.get(
  '/public/:entityType/:entityId',
  validate(seoEntityParamsSchema, 'params'),
  seoController.getPublicSeo
);

router.use(protect);

router.get(
  '/admin',
  authorizePermission('admin.seo.view'),
  validate(listSeoSchema, 'query'),
  seoController.getAllSeo
);

router.get(
  '/admin/:id',
  authorizePermission('admin.seo.view'),
  validate(seoIdSchema, 'params'),
  seoController.getSeoById
);

router.get(
  '/admin/entity/:entityType',
  authorizePermission('admin.seo.view'),
  validate(seoEntityTypeParamSchema, 'params'),
  seoController.getSeoListByEntityType
);

router.get(
  '/admin/entity/:entityType/:entityId',
  authorizePermission('admin.seo.view'),
  validate(seoEntityParamsSchema, 'params'),
  seoController.getSeoByEntity
);

router.post(
  '/',
  authorizePermission('admin.seo.create'),
  validate(createSeoSchema),
  seoController.createSeo
);

router.put(
  '/upsert',
  authorizePermission('admin.seo.create'),
  validate(upsertSeoSchema),
  seoController.upsertSeo
);

router.put(
  '/:id',
  authorizePermission('admin.seo.update'),
  validate(seoIdSchema, 'params'),
  validate(updateSeoSchema),
  seoController.updateSeo
);

router.patch(
  '/:id/status',
  authorizePermission('admin.seo.update'),
  validate(seoIdSchema, 'params'),
  validate(updateSeoStatusSchema),
  seoController.updateSeoStatus
);

router.delete(
  '/:id',
  authorizePermission('admin.seo.delete'),
  validate(seoIdSchema, 'params'),
  seoController.deleteSeo
);

module.exports = router;