const cloudinary = require('../config/cloudinary');
const { SocialMedia } = require('../models');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const uploadImageToCloudinary = (file, folder = 'bixzo/social-media') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
  } catch (err) {
    console.error('Social media Cloudinary image cleanup failed:', err.message);
  }
};

const createSocialMedia = async (data, file) => {
  if (!file) {
    throw createHttpError('Image file is required', 400);
  }

  const uploaded = await uploadImageToCloudinary(file);

  try {
    return await SocialMedia.create({
      image_url: uploaded.secure_url,
      public_id: uploaded.public_id,
      href: data.href,
      display_order: data.display_order ?? 0,
      is_active: data.is_active ?? true,
    });
  } catch (error) {
    await deleteCloudinaryImage(uploaded.public_id);
    throw error;
  }
};

const getAllSocialMedia = async (query = {}, { publicOnly = false } = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
  const offset = (page - 1) * limit;

  const where = {};

  if (publicOnly) {
    where.is_active = true;
  } else if (query.is_active !== undefined) {
    where.is_active = query.is_active === 'true' || query.is_active === true;
  }

  const { count, rows } = await SocialMedia.findAndCountAll({
    where,
    limit,
    offset,
    order: [
      ['display_order', 'ASC'],
      ['created_at', 'DESC'],
    ],
  });

  return {
    socialMedia: rows,
    pagination: {
      totalItems: count,
      currentPage: page,
      pageSize: limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getSocialMediaById = async (id, { publicOnly = false } = {}) => {
  const where = { id };
  if (publicOnly) {
    where.is_active = true;
  }

  const item = await SocialMedia.findOne({ where });
  if (!item) {
    throw createHttpError('Social media item not found', 404);
  }

  return item;
};

const updateSocialMedia = async (id, data = {}, file = null) => {
  const item = await getSocialMediaById(id);

  const hasBodyFields =
    data.href !== undefined ||
    data.display_order !== undefined ||
    data.is_active !== undefined;

  if (!file && !hasBodyFields) {
    throw createHttpError(
      'Please provide at least one field or an image file to update',
      400
    );
  }

  const payload = {};
  if (data.href !== undefined) payload.href = data.href;
  if (data.display_order !== undefined) payload.display_order = data.display_order;
  if (data.is_active !== undefined) payload.is_active = data.is_active;

  let uploaded = null;
  const oldPublicId = item.public_id;

  if (file) {
    uploaded = await uploadImageToCloudinary(file);
    payload.image_url = uploaded.secure_url;
    payload.public_id = uploaded.public_id;
  }

  try {
    await item.update(payload);
  } catch (error) {
    if (uploaded?.public_id) {
      await deleteCloudinaryImage(uploaded.public_id);
    }
    throw error;
  }

  if (uploaded && oldPublicId) {
    await deleteCloudinaryImage(oldPublicId);
  }

  return item;
};

const deleteSocialMedia = async (id) => {
  const item = await getSocialMediaById(id);
  const oldPublicId = item.public_id;

  await item.destroy();
  await deleteCloudinaryImage(oldPublicId);

  return { message: 'Social media item deleted successfully' };
};

module.exports = {
  createSocialMedia,
  getAllSocialMedia,
  getSocialMediaById,
  updateSocialMedia,
  deleteSocialMedia,
};
