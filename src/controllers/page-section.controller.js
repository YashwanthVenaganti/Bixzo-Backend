const pageSectionService = require('../services/page-section.service');

const createSection = async (req, res, next) => {
  try {
    const section = await pageSectionService.createSection(
      req.params.pageId,
      req.body,
      req.files || [],
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: 'Page section created successfully',
      data: section,
    });
  } catch (error) {
    next(error);
  }
};

const getSectionsByPage = async (req, res, next) => {
  try {
    const sections = await pageSectionService.getSectionsByPage(
      req.params.pageId,
      req.query
    );

    return res.status(200).json({
      success: true,
      data: sections,
    });
  } catch (error) {
    next(error);
  }
};

const getSectionById = async (req, res, next) => {
  try {
    const section = await pageSectionService.getSectionById(
      req.params.pageId,
      req.params.sectionId
    );

    return res.status(200).json({
      success: true,
      data: section,
    });
  } catch (error) {
    next(error);
  }
};

const updateSection = async (req, res, next) => {
  try {
    const section = await pageSectionService.updateSection(
      req.params.pageId,
      req.params.sectionId,
      req.body,
      req.files || [],
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'Page section updated successfully',
      data: section,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSection = async (req, res, next) => {
  try {
    const result = await pageSectionService.deleteSection(
      req.params.pageId,
      req.params.sectionId
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

const addImagesToSection = async (req, res, next) => {
  try {
    const result = await pageSectionService.addImagesToSection(
      req.params.pageId,
      req.params.sectionId,
      req.files || [],
      req.body,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: 'Section images uploaded successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateSectionImage = async (req, res, next) => {
  try {
    const image = await pageSectionService.updateSectionImage(
      req.params.pageId,
      req.params.sectionId,
      req.params.imageId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Section image updated successfully',
      data: image,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSectionImage = async (req, res, next) => {
  try {
    const result = await pageSectionService.deleteSectionImage(
      req.params.pageId,
      req.params.sectionId,
      req.params.imageId
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSection,
  getSectionsByPage,
  getSectionById,
  updateSection,
  deleteSection,
  addImagesToSection,
  updateSectionImage,
  deleteSectionImage,
};
