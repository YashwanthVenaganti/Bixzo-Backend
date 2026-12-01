const templateService = require('../../services/newsletter-template.service');

const createTemplate = async (req, res, next) => {
  try {
    const template = await templateService.createTemplate(
      req.body,
      req.user?.id || null
    );

    return res.status(201).json({
      success: true,
      message: 'Newsletter email template created successfully.',
      data: template,
    });
  } catch (error) {
    next(error);
  }
};

const getAllTemplates = async (req, res, next) => {
  try {
    const result = await templateService.getAllTemplates(req.query);
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Newsletter templates retrieved successfully.',
      data: result.rows,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getTemplateById = async (req, res, next) => {
  try {
    const template = await templateService.getTemplateById(req.params.id);

    return res.status(200).json({
      success: true,
      data: template,
    });
  } catch (error) {
    next(error);
  }
};

const updateTemplate = async (req, res, next) => {
  try {
    const template = await templateService.updateTemplate(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Newsletter template updated successfully.',
      data: template,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTemplate = async (req, res, next) => {
  try {
    await templateService.deleteTemplate(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Newsletter template deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const sendNewsletter = async (req, res, next) => {
  try {
    const result = await templateService.sendNewsletter(req.body);

    return res.status(200).json({
      success: true,
      message: result.is_test
        ? 'Test newsletter email sent successfully.'
        : 'Newsletter emails processed successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const sendTemplateById = async (req, res, next) => {
  try {
    const result = await templateService.sendNewsletter({
      ...(req.body || {}),
      template_id: req.params.id,
    });

    return res.status(200).json({
      success: true,
      message: result.is_test
        ? 'Test newsletter email sent successfully.'
        : 'Newsletter template sent to subscribers successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTemplate,
  getAllTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  sendNewsletter,
  sendTemplateById,
};
