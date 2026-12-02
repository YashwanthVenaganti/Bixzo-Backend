
const Joi = require('joi');

const idSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const categoryIdSchema = Joi.object({
  categoryId: Joi.string().uuid().required(),
});

const subcategoryIdSchema = Joi.object({
  subcategoryId: Joi.string().uuid().required(),
});

const productImageParamsSchema = Joi.object({
  id: Joi.string().uuid().required(),
  imageId: Joi.string().uuid().required(),
});

const categorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  slug: Joi.string().trim().max(180).allow('', null).optional(),
  description: Joi.string().allow('', null).optional(),
  is_active: Joi.boolean().optional(),
  sort_order: Joi.number().integer().min(0).optional(),
});

const updateCategorySchema = categorySchema.fork(
  ['name'],
  (schema) => schema.optional()
);

const subcategorySchema = Joi.object({
  category_id: Joi.string().uuid().required(),
  name: Joi.string().trim().min(2).max(150).required(),
  slug: Joi.string().trim().max(180).allow('', null).optional(),
  description: Joi.string().allow('', null).optional(),
  is_active: Joi.boolean().optional(),
  sort_order: Joi.number().integer().min(0).optional(),
});

const updateSubcategorySchema = subcategorySchema
  .fork(['category_id', 'name'], (schema) => schema.optional())
  .min(1);

const productSchema = Joi.object({
  category_id: Joi.string().uuid().required(),
  subcategory_id: Joi.string().uuid().allow('', null).optional(),
  name: Joi.string().trim().min(2).max(200).required(),
  slug: Joi.string().trim().max(220).allow('', null).optional(),
  sku: Joi.string().trim().max(100).allow('', null).optional(),
  short_description: Joi.string().max(500).allow('', null).optional(),
  description: Joi.string().allow('', null).optional(),
  price: Joi.number().positive().required(),
  discount_type: Joi.string()
    .valid('PERCENTAGE', 'FIXED')
    .default('PERCENTAGE'),
  discount_value: Joi.number().min(0).default(0),
  stock_quantity: Joi.number().integer().min(0).default(0),
  city: Joi.string().trim().max(100).allow('', null).optional(),
  is_featured: Joi.boolean().default(false),
  is_active: Joi.boolean().default(true),
  sort_order: Joi.number().integer().min(0).default(0),
});

const updateProductSchema = productSchema
  .fork(
    [
      'category_id',
      'subcategory_id',
      'name',
      'sku',
      'price',
    ],
    (schema) => schema.optional()
  )
  .min(1);

const productListSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().allow('').optional(),
  category_id: Joi.string().uuid().optional(),
  subcategory_id: Joi.string().uuid().optional(),
  city: Joi.string().trim().max(100).allow('').optional(),
  min_price: Joi.number().min(0).optional(),
  max_price: Joi.number().min(0).optional(),
  is_featured: Joi.boolean().optional(),
  in_stock: Joi.boolean().optional(),
  sort: Joi.string()
    .valid(
      'latest',
      'oldest',
      'price_low_to_high',
      'price_high_to_low',
      'price_asc',
      'price_desc',
      'name_ascending',
      'name_descending',
      'name_asc',
      'name_desc',
      'city_ascending',
      'city_descending',
      'city_asc',
      'city_desc',
      'popular',
      'featured'
    )
    .default('latest'),
});

const boxTemplateSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  slug: Joi.string().trim().max(180).optional(),
  description: Joi.string().allow('', null).optional(),
  base_price: Joi.number().min(0).default(0),
  min_items: Joi.number().integer().min(1).default(1),
  max_items: Joi.number().integer().min(1).default(10),
  pricing_mode: Joi.string()
    .valid('BASE_PLUS_PRODUCTS', 'PRODUCTS_ONLY')
    .default('BASE_PLUS_PRODUCTS'),
  allow_extra_products: Joi.boolean().default(false),
  is_active: Joi.boolean().default(true),
  sort_order: Joi.number().integer().min(0).default(0),
}).custom((value, helpers) => {
  if (value.min_items > value.max_items) {
    return helpers.error('any.invalid');
  }
  return value;
}, 'box quantity range validation');

const updateBoxTemplateSchema = boxTemplateSchema
  .fork(['name'], (schema) => schema.optional())
  .min(1);

const templateProductsSchema = Joi.object({
  products: Joi.array()
    .items(
      Joi.object({
        product_id: Joi.string().uuid().required(),
        min_quantity: Joi.number().integer().min(0).default(0),
        max_quantity: Joi.number().integer().min(1).default(10),
        is_required: Joi.boolean().default(false),
      })
    )
    .min(1)
    .required(),
});

const customBoxSchema = Joi.object({
  template_id: Joi.string().uuid().allow('', null).optional(),
  box_name: Joi.string().max(200).allow('', null).optional(),
  message: Joi.string().max(2000).allow('', null).optional(),
  quantity: Joi.number().integer().min(1).default(1),
  guest_token: Joi.string().uuid().allow('', null).optional(),
  items: Joi.array()
    .items(
      Joi.object({
        product_id: Joi.string().uuid().required(),
        quantity: Joi.number().integer().min(1).required(),
      })
    )
    .min(1)
    .required(),
});

module.exports = {
  idSchema,
  categoryIdSchema,
  subcategoryIdSchema,
  productImageParamsSchema,
  categorySchema,
  updateCategorySchema,
  subcategorySchema,
  updateSubcategorySchema,
  productSchema,
  updateProductSchema,
  productListSchema,
  boxTemplateSchema,
  updateBoxTemplateSchema,
  templateProductsSchema,
  customBoxSchema,
};
