const Joi = require('joi');

const imageItemSchema = Joi.object({
  media_id: Joi.string().uuid().allow(null),
  image_url: Joi.string().uri().max(1000).required(),
  public_id: Joi.string().max(255).allow('', null),
  title: Joi.string().trim().max(200).allow('', null),
  alt_text: Joi.string().trim().max(255).allow('', null),
  caption: Joi.string().trim().max(500).allow('', null),
  link_url: Joi.string().trim().max(500).allow('', null),
  display_order: Joi.number().integer().min(0).default(0),
  is_active: Joi.boolean().default(true),
});

const imageMetaItemSchema = Joi.object({
  title: Joi.string().trim().max(200).allow('', null),
  alt_text: Joi.string().trim().max(255).allow('', null),
  caption: Joi.string().trim().max(500).allow('', null),
  link_url: Joi.string().trim().max(500).allow('', null),
  display_order: Joi.number().integer().min(0),
  is_active: Joi.boolean(),
});

const pageIdParamSchema = Joi.object({
  pageId: Joi.string().uuid().required(),
});

const sectionParamsSchema = Joi.object({
  pageId: Joi.string().uuid().required(),
  sectionId: Joi.string().uuid().required(),
});

const sectionImageParamsSchema = Joi.object({
  pageId: Joi.string().uuid().required(),
  sectionId: Joi.string().uuid().required(),
  imageId: Joi.string().uuid().required(),
});

const listSectionsQuerySchema = Joi.object({
  section_type: Joi.string().trim().max(100),
  section_key: Joi.string().trim().max(150),
  is_active: Joi.boolean(),
});

const createSectionSchema = Joi.object({
  title: Joi.string().trim().max(200).allow('', null),
  section_type: Joi.string().trim().max(100).required(),
  section_key: Joi.string().trim().max(150).allow('', null),
  content: Joi.object().default({}),
  settings: Joi.object().default({}),
  display_order: Joi.number().integer().min(0).default(0),
  is_active: Joi.boolean().default(true),
  images: Joi.array().items(imageItemSchema).default([]),
  images_meta: Joi.array().items(imageMetaItemSchema).default([]),
});

const updateSectionSchema = Joi.object({
  title: Joi.string().trim().max(200).allow('', null),
  section_type: Joi.string().trim().max(100),
  section_key: Joi.string().trim().max(150).allow('', null),
  content: Joi.object(),
  settings: Joi.object(),
  display_order: Joi.number().integer().min(0),
  is_active: Joi.boolean(),
  replace_images: Joi.boolean().default(false),
  images: Joi.array().items(imageItemSchema),
  images_meta: Joi.array().items(imageMetaItemSchema),
}).default({});

const addSectionImagesSchema = Joi.object({
  images: Joi.array().items(imageItemSchema).default([]),
  images_meta: Joi.array().items(imageMetaItemSchema).default([]),
}).default({});

const updateSectionImageSchema = Joi.object({
  title: Joi.string().trim().max(200).allow('', null),
  alt_text: Joi.string().trim().max(255).allow('', null),
  caption: Joi.string().trim().max(500).allow('', null),
  link_url: Joi.string().trim().max(500).allow('', null),
  display_order: Joi.number().integer().min(0),
  is_active: Joi.boolean(),
}).min(1);

const parseMultipartJsonFields = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    req.body = {};
    return next();
  }

  const jsonFields = ['content', 'settings', 'images', 'images_meta'];

  for (const field of jsonFields) {
    if (typeof req.body[field] === 'string') {
      const trimmed = req.body[field].trim();
      if (!trimmed) {
        delete req.body[field];
        continue;
      }

      try {
        req.body[field] = JSON.parse(trimmed);
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: `Invalid JSON format in field "${field}"`,
        });
      }
    }
  }

  next();
};

module.exports = {
  pageIdParamSchema,
  sectionParamsSchema,
  sectionImageParamsSchema,
  listSectionsQuerySchema,
  createSectionSchema,
  updateSectionSchema,
  addSectionImagesSchema,
  updateSectionImageSchema,
  parseMultipartJsonFields,
};
