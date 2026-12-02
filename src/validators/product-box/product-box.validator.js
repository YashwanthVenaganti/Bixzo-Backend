const Joi = require('joi');

const productItemSchema = Joi.object({
  product_id: Joi.string()
    .uuid()
    .required(),

  quantity: Joi.number()
    .integer()
    .min(1)
    .required(),

  sort_order: Joi.number()
    .integer()
    .min(0)
    .optional(),
});

const productBoxImageSchema = Joi.object({
  url: Joi.string()
    .uri()
    .required(),

  public_id: Joi.string()
    .allow('', null)
    .optional(),
});

const productBoxImagesSchema = Joi.array()
  .items(productBoxImageSchema)
  .max(4)
  .default([]);

const createProductBoxSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .required(),

  slug: Joi.string()
    .trim()
    .max(220)
    .allow('')
    .optional(),

  sku: Joi.string()
    .trim()
    .max(100)
    .required(),

  short_description: Joi.string()
    .max(500)
    .allow('', null)
    .optional(),

  description: Joi.string()
    .allow('', null)
    .optional(),

image_url: Joi.string()
    .uri()
    .allow('', null)
    .optional(),

  cloudinary_public_id: Joi.string()
    .allow('', null)
    .optional(),

images: productBoxImagesSchema.optional(),

category_id: Joi.string().uuid().required(),
  subcategory_id: Joi.string().uuid().allow('', null).optional(),
  sub_subcategory_id: Joi.string().uuid().allow('', null).optional(),
  subcategory: Joi.string().trim().max(150).allow('', null).optional(),
  sub_subcategory: Joi.string().trim().max(150).allow('', null).optional(),

city: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required(),

price: Joi.number()
    .min(0)
    .precision(2)
    .required(),

  compare_at_price: Joi.number()
    .min(0)
    .precision(2)
    .allow(null)
    .optional(),

status: Joi.string()
    .valid('DRAFT', 'PUBLISHED', 'ARCHIVED')
    .optional(),

  is_featured: Joi.boolean()
    .optional(),

  sort_order: Joi.number()
    .integer()
    .min(0)
    .optional(),

meta_title: Joi.string()
    .max(255)
    .allow('', null)
    .optional(),

  meta_description: Joi.string()
    .allow('', null)
    .optional(),

items: Joi.array()
    .items(productItemSchema)
    .min(1)
    .required(),

}).unknown(false);

const updateProductBoxSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .optional(),

  slug: Joi.string()
    .trim()
    .max(220)
    .allow('')
    .optional(),

  sku: Joi.string()
    .trim()
    .max(100)
    .optional(),

  short_description: Joi.string()
    .max(500)
    .allow('', null)
    .optional(),

  description: Joi.string()
    .allow('', null)
    .optional(),

image_url: Joi.string()
    .uri()
    .allow('', null)
    .optional(),

  cloudinary_public_id: Joi.string()
    .allow('', null)
    .optional(),

images: productBoxImagesSchema.optional(),

category_id: Joi.string().uuid().optional(),
  subcategory_id: Joi.string().uuid().allow('', null).optional(),
  sub_subcategory_id: Joi.string().uuid().allow('', null).optional(),
  subcategory: Joi.string().trim().max(150).allow('', null).optional(),
  sub_subcategory: Joi.string().trim().max(150).allow('', null).optional(),

city: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

price: Joi.number()
    .min(0)
    .precision(2)
    .optional(),

  compare_at_price: Joi.number()
    .min(0)
    .precision(2)
    .allow(null)
    .optional(),

status: Joi.string()
    .valid('DRAFT', 'PUBLISHED', 'ARCHIVED')
    .optional(),

  is_featured: Joi.boolean()
    .optional(),

  sort_order: Joi.number()
    .integer()
    .min(0)
    .optional(),

meta_title: Joi.string()
    .max(255)
    .allow('', null)
    .optional(),

  meta_description: Joi.string()
    .allow('', null)
    .optional(),

items: Joi.array()
    .items(productItemSchema)
    .min(1)
    .optional(),

})
  .min(1)
  .unknown(false);

const updateProductBoxStatusSchema = Joi.object({
  status: Joi.string()
    .valid('DRAFT', 'PUBLISHED', 'ARCHIVED')
    .required(),
});

const productBoxIdSchema = Joi.object({
  id: Joi.string()
    .uuid()
    .required(),
});

const productBoxSlugSchema = Joi.object({
  slug: Joi.string()
    .trim()
    .required(),
});

const listProductBoxesSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional(),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional(),

  search: Joi.string()
    .trim()
    .allow('')
    .optional(),

  status: Joi.string()
    .valid('DRAFT', 'PUBLISHED', 'ARCHIVED')
    .optional(),

  featured: Joi.string()
    .valid('true', 'false')
    .optional(),

category_id: Joi.string()
    .uuid()
    .optional(),

  category: Joi.string()
    .trim()
    .max(180)
    .allow('')
    .optional(),

  subcategory_id: Joi.string()
    .uuid()
    .optional(),

subcategory: Joi.string()
    .trim()
    .max(150)
    .allow('')
    .optional(),

  sub_subcategory_id: Joi.string()
    .uuid()
    .optional(),

sub_subcategory: Joi.string()
    .trim()
    .max(180)
    .allow('')
    .optional(),

  city: Joi.string()
    .trim()
    .allow('')
    .optional(),
});

const customiseAddProductSchema = Joi.object({
  product_id: Joi.string()
    .uuid()
    .required(),

  quantity: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .optional(),
}).unknown(false);

const customiseRemoveProductParamsSchema = Joi.object({
  id: Joi.string()
    .uuid()
    .required(),

  productId: Joi.string()
    .uuid()
    .required(),
});

module.exports = {
  createProductBoxSchema,
  updateProductBoxSchema,
  updateProductBoxStatusSchema,
  productBoxIdSchema,
  productBoxSlugSchema,
  listProductBoxesSchema,
  customiseAddProductSchema,
  customiseRemoveProductParamsSchema,
};
