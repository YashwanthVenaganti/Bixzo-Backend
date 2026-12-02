const express = require('express');

const router = express.Router();

const productBoxController = require(
    '../controllers/product-box/product-box.controller'
);

const {
    protect,
    optionalProtect,
} = require('../middlewares/auth.middleware');

const {
    authorizePermission,
} = require('../middlewares/permission.middleware');

const {
    validate,
} = require('../middlewares/validate.middleware');

const {
    createProductBoxSchema,
    updateProductBoxSchema,
    updateProductBoxStatusSchema,
    productBoxIdSchema,
    productBoxSlugSchema,
    listProductBoxesSchema,
    customiseAddProductSchema,
    customiseRemoveProductParamsSchema,
} = require('../validators/product-box/product-box.validator');

router.get(
    '/',
    validate(listProductBoxesSchema, 'query'),
    productBoxController.getProductBoxes
);

router.get(
    '/slug/:slug',
    validate(productBoxSlugSchema, 'params'),
    productBoxController.getProductBoxBySlug
);

router.get(
    '/public/:id',
    validate(productBoxIdSchema, 'params'),
    productBoxController.getPublicProductBoxById
);

router.get(
    '/admin',
    protect,
    authorizePermission('admin.product_boxes.view'),
    validate(listProductBoxesSchema, 'query'),
    productBoxController.getAllProductBoxes
);

router.get(
    '/admin/:id',
    protect,
    authorizePermission('admin.product_boxes.view'),
    validate(productBoxIdSchema, 'params'),
    productBoxController.getProductBoxById
);

router.get(
    '/:id/customise',
    optionalProtect,
    validate(productBoxIdSchema, 'params'),
    productBoxController.getCustomizedProductBox
);

router.get(
    '/:id',
    validate(productBoxIdSchema, 'params'),
    productBoxController.getPublicProductBoxById
);

router.use(protect);

router.post(
    '/',
    authorizePermission('admin.product_boxes.create'),
    validate(createProductBoxSchema, 'body'),
    productBoxController.createProductBox
);

router.put(
    '/:id',
    authorizePermission('admin.product_boxes.update'),
    validate(productBoxIdSchema, 'params'),
    validate(updateProductBoxSchema, 'body'),
    productBoxController.updateProductBox
);

router.patch(
    '/:id/status',
    authorizePermission('admin.product_boxes.update'),
    validate(productBoxIdSchema, 'params'),
    validate(updateProductBoxStatusSchema, 'body'),
    productBoxController.updateProductBoxStatus
);

router.delete(
    '/:id',
    authorizePermission('admin.product_boxes.delete'),
    validate(productBoxIdSchema, 'params'),
    productBoxController.deleteProductBox
);

router.post(
    '/:id/customise/products',
    validate(productBoxIdSchema, 'params'),
    validate(customiseAddProductSchema, 'body'),
    productBoxController.addProductToCustomizedBox
);

router.delete(
    '/:id/customise/products/:productId',
    validate(customiseRemoveProductParamsSchema, 'params'),
    productBoxController.removeProductFromCustomizedBox
);

module.exports = router;
