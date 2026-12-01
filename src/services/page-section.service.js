const cloudinary = require('../config/cloudinary');
const mediaService = require('./media.service');
const {
  sequelize,
  Page,
  PageSection,
  PageSectionImage,
  Media,
} = require('../models');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const imageInclude = {
  model: PageSectionImage,
  as: 'images',
  separate: true,
  order: [
    ['display_order', 'ASC'],
    ['created_at', 'ASC'],
  ],
};

const ensurePageExists = async (pageId) => {
  const page = await Page.findByPk(pageId);
  if (!page) {
    throw createHttpError('Page not found', 404);
  }
  return page;
};

const findSectionOrFail = async (pageId, sectionId) => {
  const section = await PageSection.findOne({
    where: { id: sectionId, page_id: pageId },
    include: [imageInclude],
  });

  if (!section) {
    throw createHttpError('Page section not found', 404);
  }

  return section;
};

const cleanupUploadedImages = async (uploadedMedia = []) => {
  for (const item of uploadedMedia) {
    if (item.public_id) {
      try {
        await cloudinary.uploader.destroy(item.public_id, {
          resource_type: 'image',
        });
      } catch (err) {
        console.error('Section image Cloudinary cleanup failed:', err.message);
      }
    }
    if (item.media_id) {
      try {
        await Media.destroy({ where: { id: item.media_id } });
      } catch (err) {
        console.error('Section image Media cleanup failed:', err.message);
      }
    }
  }
};

const destroyStoredImageAsset = async (imageRecord) => {
  if (imageRecord.media_id) {
    try {
      await mediaService.deleteMedia(imageRecord.media_id);
      return;
    } catch (err) {

    }
  }

  if (imageRecord.public_id) {
    try {
      await cloudinary.uploader.destroy(imageRecord.public_id, {
        resource_type: 'image',
      });
    } catch (err) {
      console.error('Cloudinary image delete failed:', err.message);
    }
  }
};

const uploadAndBuildImageRows = async ({
  files = [],
  imagesMeta = [],
  urlImages = [],
  startOrder = 0,
  userId = null,
}) => {
  const rows = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const meta = imagesMeta[i] || {};
    const media = await mediaService.uploadMedia(
      file,
      {
        title: meta.title || file.originalname,
        alt_text: meta.alt_text || file.originalname,
        caption: meta.caption || null,
        folder: 'bixzo/cms/sections',
      },
      userId
    );

    rows.push({
      media_id: media.id,
      image_url: media.public_url,
      public_id: media.cloudinary_public_id,
      title: meta.title || file.originalname,
      alt_text: meta.alt_text || file.originalname,
      caption: meta.caption || null,
      link_url: meta.link_url || null,
      display_order:
        meta.display_order !== undefined ? Number(meta.display_order) : startOrder + rows.length,
      is_active: meta.is_active !== undefined ? Boolean(meta.is_active) : true,
      created_by: userId,
    });
  }

  for (const item of urlImages) {
    if (!item || !item.image_url) continue;

    rows.push({
      media_id: item.media_id || null,
      image_url: item.image_url,
      public_id: item.public_id || null,
      title: item.title || null,
      alt_text: item.alt_text || null,
      caption: item.caption || null,
      link_url: item.link_url || null,
      display_order:
        item.display_order !== undefined ? Number(item.display_order) : startOrder + rows.length,
      is_active: item.is_active !== undefined ? Boolean(item.is_active) : true,
      created_by: userId,
    });
  }

  return rows;
};

const createSection = async (pageId, data, files = [], userId = null) => {
  await ensurePageExists(pageId);

  let preparedImages = [];
  try {
    preparedImages = await uploadAndBuildImageRows({
      files,
      imagesMeta: data.images_meta || [],
      urlImages: data.images || [],
      startOrder: 0,
      userId,
    });

    const section = await sequelize.transaction(async (transaction) => {
      const created = await PageSection.create(
        {
          page_id: pageId,
          title: data.title ?? null,
          section_type: data.section_type,
          section_key: data.section_key ?? null,
          content: data.content || {},
          settings: data.settings || {},
          display_order: data.display_order ?? 0,
          is_active: data.is_active ?? true,
          created_by: userId,
          updated_by: userId,
        },
        { transaction }
      );

      if (preparedImages.length > 0) {
        await PageSectionImage.bulkCreate(
          preparedImages.map((img) => ({
            ...img,
            section_id: created.id,
          })),
          { transaction }
        );
      }

      return created;
    });

    return findSectionOrFail(pageId, section.id);
  } catch (error) {
    await cleanupUploadedImages(preparedImages);
    throw error;
  }
};

const getSectionsByPage = async (pageId, query = {}) => {
  await ensurePageExists(pageId);

  const where = { page_id: pageId };

  if (query.section_type) {
    where.section_type = query.section_type;
  }

  if (query.section_key) {
    where.section_key = query.section_key;
  }

  if (query.is_active !== undefined) {
    where.is_active = query.is_active === 'true' || query.is_active === true;
  }

  return PageSection.findAll({
    where,
    include: [imageInclude],
    order: [
      ['display_order', 'ASC'],
      ['created_at', 'ASC'],
    ],
  });
};

const getSectionById = async (pageId, sectionId) => {
  await ensurePageExists(pageId);
  return findSectionOrFail(pageId, sectionId);
};

const updateSection = async (
  pageId,
  sectionId,
  data,
  files = [],
  userId = null
) => {
  await ensurePageExists(pageId);
  const section = await findSectionOrFail(pageId, sectionId);

  const existingImages = section.images || [];
  const replaceImages = data.replace_images === true || data.replace_images === 'true';
  const startOrder = replaceImages
    ? 0
    : existingImages.reduce(
        (max, img) => Math.max(max, Number(img.display_order || 0) + 1),
        0
      );

  let preparedImages = [];
  try {
    preparedImages = await uploadAndBuildImageRows({
      files,
      imagesMeta: data.images_meta || [],
      urlImages: data.images || [],
      startOrder,
      userId,
    });

    await sequelize.transaction(async (transaction) => {
      const updatePayload = { updated_by: userId };
      const updatableFields = [
        'title',
        'section_type',
        'section_key',
        'content',
        'settings',
        'display_order',
        'is_active',
      ];

      for (const field of updatableFields) {
        if (data[field] !== undefined) {
          updatePayload[field] = data[field];
        }
      }

      await section.update(updatePayload, { transaction });

      if (replaceImages) {
        await PageSectionImage.destroy({
          where: { section_id: section.id },
          transaction,
        });
      }

      if (preparedImages.length > 0) {
        await PageSectionImage.bulkCreate(
          preparedImages.map((img) => ({
            ...img,
            section_id: section.id,
          })),
          { transaction }
        );
      }
    });

    if (replaceImages && existingImages.length > 0) {
      for (const oldImg of existingImages) {
        await destroyStoredImageAsset(oldImg);
      }
    }

    return findSectionOrFail(pageId, section.id);
  } catch (error) {
    await cleanupUploadedImages(preparedImages);
    throw error;
  }
};

const deleteSection = async (pageId, sectionId) => {
  await ensurePageExists(pageId);
  const section = await findSectionOrFail(pageId, sectionId);
  const existingImages = section.images || [];

  await section.destroy();

  for (const img of existingImages) {
    await destroyStoredImageAsset(img);
  }

  return { message: 'Page section deleted successfully' };
};

const addImagesToSection = async (
  pageId,
  sectionId,
  files = [],
  data = {},
  userId = null
) => {
  await ensurePageExists(pageId);
  const section = await findSectionOrFail(pageId, sectionId);

  const hasFiles = Array.isArray(files) && files.length > 0;
  const hasUrlImages = Array.isArray(data.images) && data.images.length > 0;

  if (!hasFiles && !hasUrlImages) {
    throw createHttpError('Please provide at least one image file or image URL', 400);
  }

  const existingImages = section.images || [];
  const startOrder = existingImages.reduce(
    (max, img) => Math.max(max, Number(img.display_order || 0) + 1),
    0
  );

  let preparedImages = [];
  try {
    preparedImages = await uploadAndBuildImageRows({
      files,
      imagesMeta: data.images_meta || [],
      urlImages: data.images || [],
      startOrder,
      userId,
    });

    const createdImages = await PageSectionImage.bulkCreate(
      preparedImages.map((img) => ({
        ...img,
        section_id: section.id,
      }))
    );

    return {
      section_id: section.id,
      added_count: createdImages.length,
      images: createdImages,
    };
  } catch (error) {
    await cleanupUploadedImages(preparedImages);
    throw error;
  }
};

const updateSectionImage = async (pageId, sectionId, imageId, data) => {
  await ensurePageExists(pageId);
  await findSectionOrFail(pageId, sectionId);

  const image = await PageSectionImage.findOne({
    where: { id: imageId, section_id: sectionId },
  });

  if (!image) {
    throw createHttpError('Section image not found', 404);
  }

  const allowedFields = [
    'title',
    'alt_text',
    'caption',
    'link_url',
    'display_order',
    'is_active',
  ];

  const payload = {};
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      payload[field] = data[field];
    }
  }

  await image.update(payload);
  return image;
};

const deleteSectionImage = async (pageId, sectionId, imageId) => {
  await ensurePageExists(pageId);
  await findSectionOrFail(pageId, sectionId);

  const image = await PageSectionImage.findOne({
    where: { id: imageId, section_id: sectionId },
  });

  if (!image) {
    throw createHttpError('Section image not found', 404);
  }

  await image.destroy();
  await destroyStoredImageAsset(image);

  return { message: 'Section image deleted successfully' };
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
