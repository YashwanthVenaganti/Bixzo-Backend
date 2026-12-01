const categoryService = require('../../services/product-box-category.service');

const handle = (callback, message) => async (req, res, next) => {
    try {
        const result = await callback(req);

        return res.status(200).json({
            success: true,
            message,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const createCategory = handle(
    (req) => categoryService.createCategory(req.body, req.user.id),
    'Product box category created successfully'
);

const getAllCategories = handle(
    (req) => categoryService.getAllCategories(req.query),
    'Product box categories retrieved successfully'
);

const getPublicCategories = handle(
    (req) => categoryService.getPublicCategories(req.query),
    'Product box categories retrieved successfully'
);

const getCategoryById = handle(
    (req) => categoryService.getCategoryById(req.params.id),
    'Product box category retrieved successfully'
);

const updateCategory = handle(
    (req) =>
        categoryService.updateCategory(
            req.params.id,
            req.body,
            req.user.id
        ),
    'Product box category updated successfully'
);

const deleteCategory = handle(
    (req) => categoryService.deleteCategory(req.params.id),
    'Product box category deleted successfully'
);

module.exports = {
    createCategory,
    getAllCategories,
    getPublicCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
};