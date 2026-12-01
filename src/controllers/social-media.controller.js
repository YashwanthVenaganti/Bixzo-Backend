const socialMediaService = require('../services/social-media.service');

const createSocialMedia = async (req, res, next) => {
  try {
    const item = await socialMediaService.createSocialMedia(
      req.body,
      req.file
    );

    return res.status(201).json({
      success: true,
      message: 'Social media item created successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicSocialMedia = async (req, res, next) => {
  try {
    const result = await socialMediaService.getAllSocialMedia(req.query, {
      publicOnly: true,
    });

    return res.status(200).json({
      success: true,
      data: result.socialMedia,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicSocialMediaById = async (req, res, next) => {
  try {
    const item = await socialMediaService.getSocialMediaById(req.params.id, {
      publicOnly: true,
    });

    return res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

const getAllSocialMedia = async (req, res, next) => {
  try {
    const result = await socialMediaService.getAllSocialMedia(req.query);

    return res.status(200).json({
      success: true,
      data: result.socialMedia,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getSocialMediaById = async (req, res, next) => {
  try {
    const item = await socialMediaService.getSocialMediaById(req.params.id);

    return res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

const updateSocialMedia = async (req, res, next) => {
  try {
    const item = await socialMediaService.updateSocialMedia(
      req.params.id,
      req.body,
      req.file
    );

    return res.status(200).json({
      success: true,
      message: 'Social media item updated successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSocialMedia = async (req, res, next) => {
  try {
    const result = await socialMediaService.deleteSocialMedia(req.params.id);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSocialMedia,
  getPublicSocialMedia,
  getPublicSocialMediaById,
  getAllSocialMedia,
  getSocialMediaById,
  updateSocialMedia,
  deleteSocialMedia,
};
