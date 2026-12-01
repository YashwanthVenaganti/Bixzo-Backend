
const mediaService = require('../../services/media.service');

const uploadMedia = async (req, res, next) => {
  try {
    const media = await mediaService.uploadMedia(
      req.file,
      req.body,
      req.user?.id
    );

    res.status(201).json({
      success: true,
      message: 'Media uploaded successfully',
      data: media,
    });
  } catch (error) {
    next(error);
  }
};

const getAllMedia = async (req, res, next) => {
  try {
    const result = await mediaService.getAllMedia(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMediaById = async (req, res, next) => {
  try {
    const media = await mediaService.getMediaById(req.params.id);

    res.status(200).json({
      success: true,
      data: media,
    });
  } catch (error) {
    next(error);
  }
};

const updateMedia = async (req, res, next) => {
  try {
    const media = await mediaService.updateMedia(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Media updated successfully',
      data: media,
    });
  } catch (error) {
    next(error);
  }
};

const deleteMedia = async (req, res, next) => {
  try {
    const result = await mediaService.deleteMedia(req.params.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

const getMediaFolders = async (req, res, next) => {
  try {
    const folders = await mediaService.getMediaFolders();

    res.status(200).json({
      success: true,
      data: folders,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadMedia,
  getAllMedia,
  getMediaById,
  updateMedia,
  deleteMedia,
  getMediaFolders,
};
