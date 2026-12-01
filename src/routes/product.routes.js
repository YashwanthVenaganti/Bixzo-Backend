'use strict';

const express = require('express');
const router = express.Router();

const productController = require('../controllers/product.controller');

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
    uploadProductImages,
} = require('../middlewares/product-upload.middleware');

const {
    createProductSchema,
    updateProductSchema,
    updateProductStatusSchema,
    productIdSchema,
    getProductsSchema,
} = require('../validators/product.validator');

router.get(
    '/public',
    validate(getProductsSchema, 'query'),
    productController.getPublicProducts
);

router.get(
    '/public/:id',
    validate(productIdSchema, 'params'),
    productController.getPublicProductById
);

router.use(protect);

router.get(
    '/',
    authorizePermission('products.view'),
    validate(getProductsSchema, 'query'),
    productController.getAllProducts
);

router.get(
    '/:id',
    authorizePermission('products.view'),
    validate(productIdSchema, 'params'),
    productController.getProductDetails
);

router.post(
    '/',
    authorizePermission('products.create'),
    uploadProductImages.array('images', 10),
    validate(createProductSchema),
    productController.createProduct
);

router.put(
    '/:id',
    authorizePermission('products.update'),
    uploadProductImages.array('images', 10),
    validate(productIdSchema, 'params'),
    validate(updateProductSchema),
    productController.updateProduct
);

router.patch(
    '/:id/status',
    authorizePermission('products.update'),
    validate(productIdSchema, 'params'),
    validate(updateProductStatusSchema),
    productController.updateProductStatus
);

router.delete(
    '/:id',
    authorizePermission('products.delete'),
    validate(productIdSchema, 'params'),
    productController.deleteProduct
);

module.exports = router;