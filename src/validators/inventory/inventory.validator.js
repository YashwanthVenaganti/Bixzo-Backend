const Joi = require('joi');

const movementTypes = [
  'STOCK_IN',
  'STOCK_OUT',
  'RESERVE',
  'RELEASE',
  'ADJUSTMENT',
  'TRANSFER_IN',
  'TRANSFER_OUT',
  'DAMAGE',
];

const warehouseStatus = ['ACTIVE', 'INACTIVE'];
const productTypes = ['PRODUCT', 'PRODUCT_BOX', 'MIXZO_PRODUCT'];
const productTypeFilters = ['ALL', ...productTypes];
const stockStatusFilters = ['ALL', 'IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'];

const createWarehouseSchema = Joi.object({
  name: Joi.string().trim().max(150).required(),
  code: Joi.string().trim().max(50).required(),
  description: Joi.string().allow('', null),
  address_line_1: Joi.string().max(255).allow('', null),
  address_line_2: Joi.string().max(255).allow('', null),
  city: Joi.string().max(100).allow('', null),
  state: Joi.string().max(100).allow('', null),
  postal_code: Joi.string().max(20).allow('', null),
  country: Joi.string().max(100).allow('', null),
  contact_person: Joi.string().max(150).allow('', null),
  contact_phone: Joi.string().max(20).allow('', null),
});

const updateWarehouseSchema = Joi.object({
  name: Joi.string().trim().max(150),
  code: Joi.string().trim().max(50),
  description: Joi.string().allow('', null),
  address_line_1: Joi.string().max(255).allow('', null),
  address_line_2: Joi.string().max(255).allow('', null),
  city: Joi.string().max(100).allow('', null),
  state: Joi.string().max(100).allow('', null),
  postal_code: Joi.string().max(20).allow('', null),
  country: Joi.string().max(100).allow('', null),
  contact_person: Joi.string().max(150).allow('', null),
  contact_phone: Joi.string().max(20).allow('', null),
  status: Joi.string().valid(...warehouseStatus),
}).min(1);

const warehouseIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const warehouseListSchema = Joi.object({
  status: Joi.string().valid(...warehouseStatus),
  search: Joi.string().trim().allow(''),
});

const inventoryIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const inventoryFilterFields = {
  warehouse_id: Joi.string().uuid(),
  product_id: Joi.string().uuid(),
  product_variant_id: Joi.string().uuid(),
  product_type: Joi.string().valid(...productTypeFilters),
  product_name: Joi.string().trim().allow(''),
  sku: Joi.string().trim().allow(''),
  search: Joi.string().trim().allow(''),
  stock_status: Joi.string().valid(...stockStatusFilters),
  include_unstocked: Joi.boolean().default(true),
};

const inventoryListSchema = Joi.object({
  ...inventoryFilterFields,
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const inventorySummarySchema = Joi.object({
  ...inventoryFilterFields,
});

const inventoryProductListSchema = Joi.object({
  product_type: Joi.string().valid(...productTypeFilters).default('ALL'),
  search: Joi.string().trim().allow(''),
  warehouse_id: Joi.string().uuid(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(50),
});

const stockOperationSchema = Joi.object({
  product_id: Joi.string().uuid().required(),
  product_type: Joi.string().valid(...productTypes).optional(),
  product_variant_id: Joi.string().uuid().allow(null),
  warehouse_id: Joi.string().uuid().allow(null).optional(),
  quantity: Joi.number().integer().min(1).required(),
  reorder_level: Joi.number().integer().min(0).optional(),
  reference_type: Joi.string().max(50).allow('', null),
  reference_id: Joi.string().uuid().allow(null),
  notes: Joi.string().allow('', null),
});

const stockAdjustmentSchema = Joi.object({
  product_id: Joi.string().uuid().required(),
  product_type: Joi.string().valid(...productTypes).optional(),
  product_variant_id: Joi.string().uuid().allow(null),
  warehouse_id: Joi.string().uuid().allow(null).optional(),
  quantity_on_hand: Joi.number().integer().min(0).optional(),
  quantity: Joi.number().integer().min(0).optional(),
  reorder_level: Joi.number().integer().min(0).optional(),
  reference_type: Joi.string().max(50).allow('', null),
  reference_id: Joi.string().uuid().allow(null),
  notes: Joi.string().allow('', null),
}).or('quantity_on_hand', 'quantity');

const stockTransferSchema = Joi.object({
  product_id: Joi.string().uuid().required(),
  product_type: Joi.string().valid(...productTypes).optional(),
  product_variant_id: Joi.string().uuid().allow(null),
  source_warehouse_id: Joi.string().uuid().required(),
  destination_warehouse_id: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(1).required(),
  reference_type: Joi.string().max(50).allow('', null),
  reference_id: Joi.string().uuid().allow(null),
  notes: Joi.string().allow('', null),
}).custom((value, helpers) => {
  if (value.source_warehouse_id === value.destination_warehouse_id) {
    return helpers.error('any.invalid');
  }

  return value;
}, 'Different source and destination warehouses');

const stockMovementListSchema = Joi.object({
  inventory_id: Joi.string().uuid(),
  warehouse_id: Joi.string().uuid(),
  product_id: Joi.string().uuid(),
  product_type: Joi.string().valid(...productTypeFilters),
  movement_type: Joi.string().valid(...movementTypes),
  search: Joi.string().trim().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
  createWarehouseSchema,
  updateWarehouseSchema,
  warehouseIdSchema,
  warehouseListSchema,
  inventoryIdSchema,
  inventoryListSchema,
  inventorySummarySchema,
  inventoryProductListSchema,
  stockOperationSchema,
  stockAdjustmentSchema,
  stockTransferSchema,
  stockMovementListSchema,
};
