'use strict';

const productService = require('../services/product.service');

const handle = (callback, statusCode = 200) => {
    return async (req, res, next) => {
        try {
            const data = await callback(req);

            return res.status(statusCode).json({
                success: true,
                data,
            });
        } catch (error) {
            next(error);
        }
    };
};

const createProduct = handle(
    (req) =>
        productService.createProduct(
            req.body,
            req.files || [],
            req.user.id
        ),
    201
);

const getAllProducts = handle((req) =>
    productService.getAllProducts(req.query)
);

const getPublicProducts = handle((req) =>
    productService.getPublicProducts(req.query)
);

const getProductDetails = handle((req) =>
    productService.getProductDetails(req.params.id)
);

const getPublicProductById = handle((req) =>
    productService.getPublicProductById(req.params.id)
);

const updateProduct = handle((req) =>
    productService.updateProduct(
        req.params.id,
        req.body,
        req.files || [],
        req.user.id
    )
);

const updateProductStatus = handle((req) =>
    productService.updateProductStatus(
        req.params.id,
        req.body.status,
        req.user.id
    )
);

const deleteProduct = handle((req) =>
    productService.deleteProduct(req.params.id)
);

module.exports = {
    createProduct,
    getAllProducts,
    getPublicProducts,
    getProductDetails,
    getPublicProductById,
    updateProduct,
    updateProductStatus,
    deleteProduct,
};