const Joi = require('joi');

const entityTypes = [
  'PAGE',
  'PRODUCT',
  'PRODUCT_BOX',
  'MIXZO_PRODUCT',
  'MIXZO_CATEGORY',
  'MIXZO_TEMPLATE',
];

const normalizeEntityType = (value) =>
  String(value || '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

const validateEntityType = (value, helpers) => {
  const normalized = normalizeEntityType(value);
  if (!entityTypes.includes(normalized)) {
    return helpers.error('any.only', { valids: entityTypes });
  }
  return normalized;
};

const entityTypeSchema = Joi.string()
  .trim()
  .custom(validateEntityType)
  .required();

const structuredDataSchema = Joi.object().unknown(true).allow(null);

const seoFields = {
  entity_type: entityTypeSchema,

  entity_id: Joi.string().uuid().required(),

  seo_title: Joi.string().trim().min(2).max(255).required(),

  meta_description: Joi.string().trim().max(500).allow('', null).optional(),

  focus_keyword: Joi.string().trim().max(150).allow('', null).optional(),

  keywords: Joi.array()
    .items(Joi.string().trim().max(100))
    .max(30)
    .optional(),

  canonical_url: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .allow('', null)
    .optional(),

  robots_index: Joi.boolean().optional(),

  robots_follow: Joi.boolean().optional(),

  og_title: Joi.string().trim().max(255).allow('', null).optional(),

  og_description: Joi.string().trim().max(500).allow('', null).optional(),

  og_image_url: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .allow('', null)
    .optional(),

  og_type: Joi.string().valid('website', 'article', 'product').optional(),

  twitter_card: Joi.string()
    .valid('summary', 'summary_large_image')
    .optional(),

  twitter_title: Joi.string().trim().max(255).allow('', null).optional(),

  twitter_description: Joi.string().trim().max(500).allow('', null).optional(),

  twitter_image_url: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .allow('', null)
    .optional(),

  structured_data: structuredDataSchema.optional(),

  is_active: Joi.boolean().optional(),
};

const createSeoSchema = Joi.object({
  ...seoFields,
});

const updateSeoSchema = Joi.object({
  seo_title: Joi.string().trim().min(2).max(255).optional(),

  meta_description: Joi.string().trim().max(500).allow('', null).optional(),

  focus_keyword: Joi.string().trim().max(150).allow('', null).optional(),

  keywords: Joi.array()
    .items(Joi.string().trim().max(100))
    .max(30)
    .optional(),

  canonical_url: seoFields.canonical_url,

  robots_index: Joi.boolean().optional(),

  robots_follow: Joi.boolean().optional(),

  og_title: seoFields.og_title,

  og_description: seoFields.og_description,

  og_image_url: seoFields.og_image_url,

  og_type: seoFields.og_type,

  twitter_card: seoFields.twitter_card,

  twitter_title: seoFields.twitter_title,

  twitter_description: seoFields.twitter_description,

  twitter_image_url: seoFields.twitter_image_url,

  structured_data: structuredDataSchema.optional(),

  is_active: Joi.boolean().optional(),
}).min(1);

const upsertSeoSchema = Joi.object({
  ...seoFields,
});

const updateSeoStatusSchema = Joi.object({
  is_active: Joi.boolean().required(),
});

const seoIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const seoEntityTypeParamSchema = Joi.object({
  entityType: entityTypeSchema,
});

const seoEntityParamsSchema = Joi.object({
  entityType: entityTypeSchema,
  entityId: Joi.string().trim().min(1).required(),
});

const listSeoSchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),

  limit: Joi.number().integer().min(1).max(100).optional(),

  search: Joi.string().trim().allow('').optional(),

  entity_type: Joi.string().trim().custom(validateEntityType).optional(),

  is_active: Joi.string().valid('true', 'false').optional(),
});

module.exports = {
  createSeoSchema,
  updateSeoSchema,
  upsertSeoSchema,
  updateSeoStatusSchema,
  seoIdSchema,
  seoEntityTypeParamSchema,
  seoEntityParamsSchema,
  listSeoSchema,
};