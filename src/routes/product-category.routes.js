const express = require('express');
const router = express.Router();

const productCategoryController = require('../controllers/product-category.controller');

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  getAllCategoriesSchema,
} = require('../validators/product-category.validator');

router.get(
  '/public',
  validate(getAllCategoriesSchema, 'query'),
  productCategoryController.getPublicCategories
);

router.use(protect);

router.post(
  '/',
  authorizePermission('products.create'),
  validate(createCategorySchema),
  productCategoryController.createCategory
);

router.get(
  '/',
  authorizePermission('products.view'),
  validate(getAllCategoriesSchema, 'query'),
  productCategoryController.getAllCategories
);

router.get(
  '/:id',
  authorizePermission('products.view'),
  validate(categoryIdSchema, 'params'),
  productCategoryController.getCategoryById
);

router.put(
  '/:id',
  authorizePermission('products.update'),
  validate(categoryIdSchema, 'params'),
  validate(updateCategorySchema),
  productCategoryController.updateCategory
);

router.delete(
  '/:id',
  authorizePermission('products.delete'),
  validate(categoryIdSchema, 'params'),
  productCategoryController.deleteCategory
);

module.exports = router;
