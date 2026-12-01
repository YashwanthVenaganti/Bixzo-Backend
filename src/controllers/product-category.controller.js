const productCategoryService = require('../services/product-category.service');

const createCategory = async (req, res, next) => {
  try {
    const category = await productCategoryService.createCategory(
      req.body,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const getAllCategories = async (req, res, next) => {
  try {
    const result = await productCategoryService.getAllCategories(
      req.query
    );

    return res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: result.categories,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicCategories = async (req, res, next) => {
  try {
    const result = await productCategoryService.getPublicCategories(
      req.query
    );

    return res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: result.categories,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const category = await productCategoryService.getCategoryById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Category retrieved successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await productCategoryService.updateCategory(
      req.params.id,
      req.body,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const result = await productCategoryService.deleteCategory(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getPublicCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
