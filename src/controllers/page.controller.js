const pageService = require('../services/page.service');

const {
  validateCreatePage,
  validateUpdatePage,
} = require('../validators/page.validator');

const createPage = async (req, res, next) => {
  try {
    const { error, value } = validateCreatePage(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.details.map((item) => item.message),
      });
    }

    const page = await pageService.createPage(
      value,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: 'Page created successfully',
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

const getAllPages = async (req, res, next) => {
  try {
    const result = await pageService.getAllPages(req.query);

    return res.status(200).json({
      success: true,
      data: result.pages,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getPageById = async (req, res, next) => {
  try {
    const page = await pageService.getPageById(req.params.id);

    return res.status(200).json({
      success: true,
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

const updatePage = async (req, res, next) => {
  try {
    const { error, value } = validateUpdatePage(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.details.map((item) => item.message),
      });
    }

    const page = await pageService.updatePage(
      req.params.id,
      value,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'Page updated successfully',
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

const deletePage = async (req, res, next) => {
  try {
    const result = await pageService.deletePage(req.params.id);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

const publishPage = async (req, res, next) => {
  try {
    const page = await pageService.publishPage(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'Page published successfully',
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

const unpublishPage = async (req, res, next) => {
  try {
    const page = await pageService.unpublishPage(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'Page unpublished successfully',
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicHomepage = async (req, res, next) => {
  try {
    const page = await pageService.getPublicPage({ isHomepage: true });

    return res.status(200).json({
      success: true,
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicPageBySlug = async (req, res, next) => {
  try {
    const page = await pageService.getPublicPage({
      slug: req.params.slug,
    });

    return res.status(200).json({
      success: true,
      data: page,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPage,
  getAllPages,
  getPageById,
  updatePage,
  deletePage,
  publishPage,
  unpublishPage,
  getPublicHomepage,
  getPublicPageBySlug,
};
