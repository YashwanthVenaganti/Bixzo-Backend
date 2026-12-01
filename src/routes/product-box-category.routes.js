const express = require('express');
const router = express.Router();

const { protect } = require('../middlewares/auth.middleware');
const {
    authorizePermission,
} = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const controller = require('../controllers/product-box/product-box-category.controller');

const {
    categoryIdSchema,
    createCategorySchema,
    updateCategorySchema,
    listCategoriesSchema,
} = require('../validators//product-box/product-box-category.validator');

router.get(
    '/public',
    validate(listCategoriesSchema, 'query'),
    controller.getPublicCategories
);

router.use(protect);

router.get(
    '/',
    authorizePermission('admin.product_boxes.view'),
    validate(listCategoriesSchema, 'query'),
    controller.getAllCategories
);

router.get(
    '/:id',
    authorizePermission('admin.product_boxes.view'),
    validate(categoryIdSchema, 'params'),
    controller.getCategoryById
);

router.post(
    '/',
    authorizePermission('admin.product_boxes.create'),
    validate(createCategorySchema, 'body'),
    controller.createCategory
);

router.put(
    '/:id',
    authorizePermission('admin.product_boxes.update'),
    validate(categoryIdSchema, 'params'),
    validate(updateCategorySchema, 'body'),
    controller.updateCategory
);

router.delete(
    '/:id',
    authorizePermission('admin.product_boxes.delete'),
    validate(categoryIdSchema, 'params'),
    controller.deleteCategory
);

module.exports = router;