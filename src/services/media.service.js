const cloudinary = require('../config/cloudinary');
const { Media } = require('../models');
const { Op } = require('sequelize');

const uploadToCloudinary = (file, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder || 'bixzo/media',
        resource_type: 'auto',
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    uploadStream.end(file.buffer);
  });
};

const uploadMedia = async (file, data = {}, uploadedBy) => {
  if (!file) {
    throw new Error('Please select a file to upload');
  }

  let cloudinaryResult;

  try {
    cloudinaryResult = await uploadToCloudinary(
      file,
      data.folder || 'bixzo/media'
    );

    const mediaType = file.mimetype.startsWith('image/')
      ? 'IMAGE'
      : file.mimetype.startsWith('video/')
        ? 'VIDEO'
        : file.mimetype.startsWith('application/')
          ? 'DOCUMENT'
          : 'OTHER';

    const media = await Media.create({
      title: data.title || file.originalname,
      original_name: file.originalname,
      file_name: cloudinaryResult.public_id,
      mime_type: file.mimetype,
      media_type: mediaType,
      file_size: file.size,
      storage_path: cloudinaryResult.public_id,
      public_url: cloudinaryResult.secure_url,
      cloudinary_public_id: cloudinaryResult.public_id,
      alt_text: data.alt_text || null,
      caption: data.caption || null,
      folder: data.folder || 'bixzo/media',
      uploaded_by: uploadedBy || null,
    });

    return media;
  } catch (error) {

    if (cloudinaryResult?.public_id) {
      try {
        await cloudinary.uploader.destroy(cloudinaryResult.public_id, {
          resource_type: cloudinaryResult.resource_type || 'image',
        });
      } catch (cleanupError) {
        console.error('Cloudinary cleanup failed:', cleanupError.message);
      }
    }

    throw error;
  }
};

const getAllMedia = async (query = {}) => {
  const {
    page = 1,
    limit = 20,
    search,
    media_type,
    folder,
  } = query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const where = {};

  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { original_name: { [Op.iLike]: `%${search}%` } },
    ];
  }

  if (media_type) where.media_type = media_type;
  if (folder) where.folder = folder;

  const result = await Media.findAndCountAll({
    where,
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    order: [['created_at', 'DESC']],
  });

  return {
    total: result.count,
    page: pageNumber,
    limit: pageSize,
    totalPages: Math.ceil(result.count / pageSize),
    media: result.rows,
  };
};

const getMediaById = async (id) => {
  const media = await Media.findByPk(id);

  if (!media) {
    throw new Error('Media not found');
  }

  return media;
};

const updateMedia = async (id, data) => {
  const media = await getMediaById(id);

  const allowedFields = ['title', 'alt_text', 'caption', 'folder'];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      media[field] = data[field];
    }
  }

  await media.save();
  return media;
};

const deleteMedia = async (id) => {
  const media = await getMediaById(id);

  await cloudinary.uploader.destroy(media.cloudinary_public_id, {
    resource_type:
      media.media_type === 'VIDEO'
        ? 'video'
        : media.media_type === 'IMAGE'
          ? 'image'
          : 'raw',
  });

  await media.destroy();

  return { message: 'Media deleted successfully' };
};

const getMediaFolders = async () => {
  const folders = await Media.findAll({
    attributes: ['folder'],
    group: ['folder'],
    raw: true,
  });

  return folders.map((item) => item.folder).filter(Boolean);
};

module.exports = {
  uploadMedia,
  getAllMedia,
  getMediaById,
  updateMedia,
  deleteMedia,
  getMediaFolders,
};
