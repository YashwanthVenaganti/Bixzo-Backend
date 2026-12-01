const { Op, QueryTypes, literal } = require('sequelize');
const {
  sequelize,
  Warehouse,
  Inventory,
  StockMovement,
  Product,
  ProductVariant,
  ProductBox,
  MixzoProduct,
} = require('../models');

const PRODUCT_TYPE_LABELS = {
  PRODUCT: 'Product',
  PRODUCT_BOX: 'Product Box',
  MIXZO_PRODUCT: 'MIXZO Product',
};

const STOCK_STATUS_LABELS = {
  IN_STOCK: 'In Stock',
  LOW_STOCK: 'Low Stock',
  OUT_OF_STOCK: 'Out of Stock',
};

const AVAILABLE_STOCK_EXPR =
  '(COALESCE("Inventory"."quantity_on_hand", 0) - COALESCE("Inventory"."quantity_reserved", 0) - COALESCE("Inventory"."quantity_damaged", 0))';

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const computeAvailableQuantity = (inv) =>
  Number(inv.quantity_on_hand || 0) -
  Number(inv.quantity_reserved || 0) -
  Number(inv.quantity_damaged || 0);

const computeStockStatus = (available, reorderLevel) => {
  if (available <= 0) return 'OUT_OF_STOCK';
  if (available <= Number(reorderLevel || 0)) return 'LOW_STOCK';
  return 'IN_STOCK';
};

const getInventoryIncludes = () => [
  {
    model: Warehouse,
    as: 'warehouse',
    attributes: ['id', 'name', 'code'],
    required: false,
  },
  {
    model: Product,
    as: 'product',
    attributes: ['id', 'name', 'sku', 'status'],
    required: false,
  },
  {
    model: ProductVariant,
    as: 'productVariant',
    attributes: ['id', 'name', 'sku', 'is_active'],
    required: false,
  },
  {
    model: ProductBox,
    as: 'productBox',
    attributes: ['id', 'name', 'sku', 'status'],
    required: false,
  },
  {
    model: MixzoProduct,
    as: 'mixzoProduct',
    attributes: ['id', 'name', 'sku', 'is_active'],
    required: false,
  },
];

const extractProductDetails = (inv) => {
  const productType = inv.product_type || 'PRODUCT';

  if (productType === 'PRODUCT_BOX') {
    const box = inv.productBox || null;
    return {
      product_id: inv.product_box_id,
      product_type: 'PRODUCT_BOX',
      product_type_label: PRODUCT_TYPE_LABELS.PRODUCT_BOX,
      product_name: box?.name || null,
      sku: box?.sku || null,
      variant_name: null,
      product: box
        ? {
            id: box.id,
            name: box.name,
            sku: box.sku,
            status: box.status,
            product_type: 'PRODUCT_BOX',
            product_type_label: PRODUCT_TYPE_LABELS.PRODUCT_BOX,
          }
        : null,
    };
  }

  if (productType === 'MIXZO_PRODUCT') {
    const mixzo = inv.mixzoProduct || null;
    return {
      product_id: inv.mixzo_product_id,
      product_type: 'MIXZO_PRODUCT',
      product_type_label: PRODUCT_TYPE_LABELS.MIXZO_PRODUCT,
      product_name: mixzo?.name || null,
      sku: mixzo?.sku || null,
      variant_name: null,
      product: mixzo
        ? {
            id: mixzo.id,
            name: mixzo.name,
            sku: mixzo.sku,
            status: mixzo.is_active ? 'ACTIVE' : 'INACTIVE',
            product_type: 'MIXZO_PRODUCT',
            product_type_label: PRODUCT_TYPE_LABELS.MIXZO_PRODUCT,
          }
        : null,
    };
  }

  const product = inv.product || null;
  const variant = inv.productVariant || null;

  return {
    product_id: inv.product_id,
    product_type: 'PRODUCT',
    product_type_label: PRODUCT_TYPE_LABELS.PRODUCT,
    product_name: product?.name || null,
    sku: variant?.sku || product?.sku || null,
    variant_name: variant?.name || null,
    product: product
      ? {
          id: product.id,
          name: product.name,
          sku: product.sku,
          status: product.status,
          product_type: 'PRODUCT',
          product_type_label: PRODUCT_TYPE_LABELS.PRODUCT,
        }
      : null,
  };
};

const formatInventoryRecord = (record) => {
  const plain = typeof record.toJSON === 'function' ? record.toJSON() : record;
  const available = computeAvailableQuantity(plain);
  const stockStatus = computeStockStatus(available, plain.reorder_level);
  const productInfo = extractProductDetails(plain);

  return {
    id: plain.id,
    inventory_id: plain.id,
    has_inventory_record: true,
    product_id: productInfo.product_id,
    raw_product_id: plain.product_id || null,
    product_box_id: plain.product_box_id || null,
    mixzo_product_id: plain.mixzo_product_id || null,
    product_type: productInfo.product_type,
    product_type_label: productInfo.product_type_label,
    product_name: productInfo.product_name,
    sku: productInfo.sku,
    product_variant_id: plain.product_variant_id || null,
    variant_name: productInfo.variant_name,
    warehouse_id: plain.warehouse_id,
    warehouse_name: plain.warehouse?.name || null,
    warehouse_code: plain.warehouse?.code || null,
    quantity_on_hand: Number(plain.quantity_on_hand || 0),
    quantity_reserved: Number(plain.quantity_reserved || 0),
    quantity_damaged: Number(plain.quantity_damaged || 0),
    available_quantity: available,
    available_stock: available,
    reorder_level: Number(plain.reorder_level || 0),
    stock_status: stockStatus,
    stock_status_label: STOCK_STATUS_LABELS[stockStatus],
    warehouse: plain.warehouse || null,
    product: productInfo.product,
    productVariant: plain.productVariant || null,
    productBox: plain.productBox || null,
    mixzoProduct: plain.mixzoProduct || null,
    created_at: plain.created_at,
    updated_at: plain.updated_at,
  };
};

const formatStockMovement = (movement) => {
  const plain =
    typeof movement.toJSON === 'function' ? movement.toJSON() : movement;
  const inv = plain.inventory || null;
  const productInfo = inv ? extractProductDetails(inv) : null;

  return {
    id: plain.id,
    inventory_id: plain.inventory_id,
    movement_type: plain.movement_type,
    quantity: Number(plain.quantity || 0),
    reference_type: plain.reference_type || null,
    reference_id: plain.reference_id || null,
    source_warehouse_id: plain.source_warehouse_id || null,
    destination_warehouse_id: plain.destination_warehouse_id || null,
    source_warehouse: plain.sourceWarehouse || null,
    destination_warehouse: plain.destinationWarehouse || null,
    notes: plain.notes || null,
    performed_by: plain.performed_by || null,
    product_id: productInfo?.product_id || null,
    product_type: productInfo?.product_type || null,
    product_type_label: productInfo?.product_type_label || null,
    product_name: productInfo?.product_name || null,
    sku: productInfo?.sku || null,
    variant_name: productInfo?.variant_name || null,
    warehouse_id: inv?.warehouse_id || null,
    warehouse_name: inv?.warehouse?.name || null,
    warehouse_code: inv?.warehouse?.code || null,
    warehouse: inv?.warehouse || null,
    inventory: inv ? formatInventoryRecord(inv) : null,
    created_at: plain.created_at,
    updated_at: plain.updated_at,
  };
};

const buildInventoryQueryConfig = (filters = {}, { lowStockOnly = false } = {}) => {
  const {
    warehouse_id,
    product_id,
    product_variant_id,
    product_type,
    product_name,
    sku,
    search,
    stock_status,
  } = filters;

  const andConditions = [];

  if (warehouse_id) {
    andConditions.push({ warehouse_id });
  }

  if (product_type && product_type !== 'ALL') {
    andConditions.push({ product_type });
  }

  if (product_id) {
    andConditions.push({
      [Op.or]: [
        { product_id },
        { product_box_id: product_id },
        { mixzo_product_id: product_id },
      ],
    });
  }

  if (product_variant_id) {
    andConditions.push({ product_variant_id });
  }

  if (product_name && product_name.trim()) {
    const term = `%${product_name.trim()}%`;
    andConditions.push({
      [Op.or]: [
        { '$product.name$': { [Op.iLike]: term } },
        { '$productBox.name$': { [Op.iLike]: term } },
        { '$mixzoProduct.name$': { [Op.iLike]: term } },
      ],
    });
  }

  if (sku && sku.trim()) {
    const term = `%${sku.trim()}%`;
    andConditions.push({
      [Op.or]: [
        { '$product.sku$': { [Op.iLike]: term } },
        { '$productVariant.sku$': { [Op.iLike]: term } },
        { '$productBox.sku$': { [Op.iLike]: term } },
        { '$mixzoProduct.sku$': { [Op.iLike]: term } },
      ],
    });
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    andConditions.push({
      [Op.or]: [
        { '$product.name$': { [Op.iLike]: term } },
        { '$product.sku$': { [Op.iLike]: term } },
        { '$productVariant.name$': { [Op.iLike]: term } },
        { '$productVariant.sku$': { [Op.iLike]: term } },
        { '$productBox.name$': { [Op.iLike]: term } },
        { '$productBox.sku$': { [Op.iLike]: term } },
        { '$mixzoProduct.name$': { [Op.iLike]: term } },
        { '$mixzoProduct.sku$': { [Op.iLike]: term } },
      ],
    });
  }

  if (lowStockOnly) {
    andConditions.push(
      literal(`${AVAILABLE_STOCK_EXPR} <= "Inventory"."reorder_level"`)
    );
  }

  if (stock_status && stock_status !== 'ALL') {
    if (stock_status === 'OUT_OF_STOCK') {
      andConditions.push(literal(`${AVAILABLE_STOCK_EXPR} <= 0`));
    } else if (stock_status === 'LOW_STOCK') {
      andConditions.push(
        literal(
          `${AVAILABLE_STOCK_EXPR} > 0 AND ${AVAILABLE_STOCK_EXPR} <= "Inventory"."reorder_level"`
        )
      );
    } else if (stock_status === 'IN_STOCK') {
      andConditions.push(
        literal(`${AVAILABLE_STOCK_EXPR} > "Inventory"."reorder_level"`)
      );
    }
  }

  return {
    where: andConditions.length ? { [Op.and]: andConditions } : {},
    include: getInventoryIncludes(),
  };
};

const createWarehouse = async (data) => {
  return Warehouse.create(data);
};

const getAllWarehouses = async ({ status, search } = {}) => {
  const where = {};

  if (status) where.status = status;

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { code: { [Op.iLike]: `%${search}%` } },
      { city: { [Op.iLike]: `%${search}%` } },
    ];
  }

  return Warehouse.findAll({
    where,
    order: [['created_at', 'DESC']],
  });
};

const getWarehouseById = async (id, transaction) => {
  const warehouse = await Warehouse.findByPk(id, { transaction });

  if (!warehouse) {
    throw createHttpError('Warehouse not found.', 404);
  }

  return warehouse;
};

const resolveWarehouseId = async (
  warehouseId,
  transaction,
  { createDefaultIfMissing = false } = {}
) => {
  if (warehouseId) {
    const warehouse = await getWarehouseById(warehouseId, transaction);
    return warehouse.id;
  }

  let warehouse = await Warehouse.findOne({
    where: { status: 'ACTIVE' },
    order: [['created_at', 'ASC']],
    transaction,
  });

  if (!warehouse) {
    warehouse = await Warehouse.findOne({
      order: [['created_at', 'ASC']],
      transaction,
    });
  }

  if (!warehouse && createDefaultIfMissing) {
    warehouse = await Warehouse.create(
      {
        name: 'Main Warehouse',
        code: 'MAIN-WH',
        description: 'Default warehouse',
        status: 'ACTIVE',
      },
      { transaction }
    );
  }

  if (!warehouse) {
    throw createHttpError('Warehouse not found.', 404);
  }

  return warehouse.id;
};

const updateWarehouse = async (id, data) => {
  const warehouse = await getWarehouseById(id);

  await warehouse.update(data);

  return warehouse;
};

const deleteWarehouse = async (id) => {
  const warehouse = await getWarehouseById(id);

  const inventoryCount = await Inventory.count({
    where: { warehouse_id: id },
  });

  if (inventoryCount > 0) {
    throw createHttpError(
      'Cannot delete a warehouse that has inventory records.',
      400
    );
  }

  await warehouse.destroy();

  return warehouse;
};

const getInventoryProducts = async ({
  product_type = 'ALL',
  search = '',
  warehouse_id,
  page = 1,
  limit = 50,
} = {}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const offset = (pageNumber - 1) * pageSize;
  const fetchLimit = offset + pageSize;
  const trimmedSearch = search ? search.trim() : '';

  const buildSearchWhere = () =>
    trimmedSearch
      ? {
          [Op.or]: [
            { name: { [Op.iLike]: `%${trimmedSearch}%` } },
            { sku: { [Op.iLike]: `%${trimmedSearch}%` } },
          ],
        }
      : {};

  const includeBoxes =
    product_type === 'ALL' || product_type === 'PRODUCT_BOX';
  const includeMixzo =
    product_type === 'ALL' || product_type === 'MIXZO_PRODUCT';
  const includeStandard =
    product_type === 'ALL' || product_type === 'PRODUCT';

  const [boxResult, mixzoResult, productResult] = await Promise.all([
    includeBoxes
      ? ProductBox.findAndCountAll({
          where: buildSearchWhere(),
          attributes: ['id', 'name', 'sku', 'status', 'price', 'created_at'],
          order: [['created_at', 'DESC']],
          limit: fetchLimit,
        })
      : { count: 0, rows: [] },
    includeMixzo
      ? MixzoProduct.findAndCountAll({
          where: buildSearchWhere(),
          attributes: [
            'id',
            'name',
            'sku',
            'is_active',
            'price',
            'sale_price',
            'created_at',
          ],
          order: [['created_at', 'DESC']],
          limit: fetchLimit,
        })
      : { count: 0, rows: [] },
    includeStandard
      ? Product.findAndCountAll({
          where: buildSearchWhere(),
          attributes: [
            'id',
            'name',
            'sku',
            'status',
            'base_price',
            'sale_price',
            'created_at',
          ],
          include: [
            {
              model: ProductVariant,
              as: 'variants',
              attributes: ['id', 'name', 'sku', 'is_active', 'display_order'],
              required: false,
            },
          ],
          distinct: true,
          order: [['created_at', 'DESC']],
          limit: fetchLimit,
        })
      : { count: 0, rows: [] },
  ]);

  const combined = [
    ...boxResult.rows.map((box) => ({
      id: box.id,
      product_id: box.id,
      product_type: 'PRODUCT_BOX',
      product_type_label: PRODUCT_TYPE_LABELS.PRODUCT_BOX,
      name: box.name,
      sku: box.sku,
      status: box.status,
      price: Number(box.price || 0),
      variants: [],
      created_at: box.created_at,
    })),
    ...mixzoResult.rows.map((mp) => ({
      id: mp.id,
      product_id: mp.id,
      product_type: 'MIXZO_PRODUCT',
      product_type_label: PRODUCT_TYPE_LABELS.MIXZO_PRODUCT,
      name: mp.name,
      sku: mp.sku,
      status: mp.is_active ? 'ACTIVE' : 'INACTIVE',
      price: Number(mp.sale_price ?? mp.price ?? 0),
      variants: [],
      created_at: mp.created_at,
    })),
    ...productResult.rows.map((p) => ({
      id: p.id,
      product_id: p.id,
      product_type: 'PRODUCT',
      product_type_label: PRODUCT_TYPE_LABELS.PRODUCT,
      name: p.name,
      sku: p.sku,
      status: p.status,
      price: Number(p.sale_price ?? p.base_price ?? 0),
      variants: (p.variants || []).map((v) => ({
        id: v.id,
        name: v.name,
        sku: v.sku,
        is_active: v.is_active,
      })),
      created_at: p.created_at,
    })),
  ];

  combined.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const pagedRows = combined.slice(offset, offset + pageSize);

  if (warehouse_id && pagedRows.length > 0) {
    const invRecords = await Inventory.findAll({
      where: { warehouse_id },
      attributes: [
        'id',
        'product_type',
        'product_id',
        'product_box_id',
        'mixzo_product_id',
        'product_variant_id',
        'quantity_on_hand',
        'quantity_reserved',
        'quantity_damaged',
      ],
    });

    const invMap = new Map();
    for (const inv of invRecords) {
      const targetId =
        inv.product_type === 'PRODUCT_BOX'
          ? inv.product_box_id
          : inv.product_type === 'MIXZO_PRODUCT'
            ? inv.mixzo_product_id
            : inv.product_id;
      const key = `${inv.product_type}:${targetId}:${inv.product_variant_id || ''}`;
      invMap.set(key, computeAvailableQuantity(inv));
    }

    for (const item of pagedRows) {
      if (item.variants.length > 0) {
        item.variants = item.variants.map((v) => ({
          ...v,
          available_quantity:
            invMap.get(`PRODUCT:${item.id}:${v.id}`) ?? 0,
        }));
      }
      item.available_quantity =
        invMap.get(`${item.product_type}:${item.id}:`) ?? 0;
    }
  }

  return {
    rows: pagedRows,
    count: boxResult.count + mixzoResult.count + productResult.count,
    page: pageNumber,
    limit: pageSize,
  };
};

const getUnstockedInventoryEntries = async (filters = {}) => {
  const {
    warehouse_id,
    product_id,
    product_variant_id,
    product_type = 'ALL',
    product_name,
    sku,
    search,
    stock_status,
    include_unstocked = true,
  } = filters;

  const shouldInclude =
    include_unstocked !== false &&
    include_unstocked !== 'false' &&
    !warehouse_id &&
    (!stock_status || stock_status === 'ALL' || stock_status === 'OUT_OF_STOCK');

  if (!shouldInclude) {
    return [];
  }

  const existingRecords = await Inventory.findAll({
    attributes: [
      'product_type',
      'product_id',
      'product_box_id',
      'mixzo_product_id',
      'product_variant_id',
    ],
    raw: true,
  });

  const stockedBoxIds = new Set();
  const stockedMixzoIds = new Set();
  const stockedProductIds = new Set();
  const stockedVariantIds = new Set();

  for (const rec of existingRecords) {
    if (rec.product_type === 'PRODUCT_BOX' && rec.product_box_id) {
      stockedBoxIds.add(rec.product_box_id);
    } else if (rec.product_type === 'MIXZO_PRODUCT' && rec.mixzo_product_id) {
      stockedMixzoIds.add(rec.mixzo_product_id);
    } else if (rec.product_type === 'PRODUCT' && rec.product_id) {
      stockedProductIds.add(rec.product_id);
      if (rec.product_variant_id) {
        stockedVariantIds.add(rec.product_variant_id);
      }
    }
  }

  const buildCatalogFilter = (excludeIds) => {
    const andConditions = [];
    if (excludeIds.size > 0) {
      andConditions.push({ id: { [Op.notIn]: Array.from(excludeIds) } });
    }
    if (product_id) {
      andConditions.push({ id: product_id });
    }
    if (product_name && product_name.trim()) {
      andConditions.push({ name: { [Op.iLike]: `%${product_name.trim()}%` } });
    }
    if (sku && sku.trim()) {
      andConditions.push({ sku: { [Op.iLike]: `%${sku.trim()}%` } });
    }
    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      andConditions.push({
        [Op.or]: [
          { name: { [Op.iLike]: term } },
          { sku: { [Op.iLike]: term } },
        ],
      });
    }
    return andConditions.length ? { [Op.and]: andConditions } : {};
  };

  const includeBoxes =
    !product_variant_id &&
    (product_type === 'ALL' || product_type === 'PRODUCT_BOX');
  const includeMixzo =
    !product_variant_id &&
    (product_type === 'ALL' || product_type === 'MIXZO_PRODUCT');
  const includeProducts =
    product_type === 'ALL' || product_type === 'PRODUCT';

  const productAnd = [];
  if (product_id) productAnd.push({ id: product_id });
  if (product_name && product_name.trim()) {
    productAnd.push({ name: { [Op.iLike]: `%${product_name.trim()}%` } });
  }
  if (sku && sku.trim()) {
    const term = `%${sku.trim()}%`;
    productAnd.push({
      [Op.or]: [
        { sku: { [Op.iLike]: term } },
        { '$variants.sku$': { [Op.iLike]: term } },
      ],
    });
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    productAnd.push({
      [Op.or]: [
        { name: { [Op.iLike]: term } },
        { sku: { [Op.iLike]: term } },
        { '$variants.name$': { [Op.iLike]: term } },
        { '$variants.sku$': { [Op.iLike]: term } },
      ],
    });
  }
  if (product_variant_id) {
    productAnd.push({ '$variants.id$': product_variant_id });
  }

  const [boxes, mixzoProducts, products] = await Promise.all([
    includeBoxes
      ? ProductBox.findAll({
          where: buildCatalogFilter(stockedBoxIds),
          attributes: ['id', 'name', 'sku', 'status', 'created_at'],
          order: [['created_at', 'DESC']],
          raw: true,
        })
      : [],
    includeMixzo
      ? MixzoProduct.findAll({
          where: buildCatalogFilter(stockedMixzoIds),
          attributes: ['id', 'name', 'sku', 'is_active', 'created_at'],
          order: [['created_at', 'DESC']],
          raw: true,
        })
      : [],
    includeProducts
      ? Product.findAll({
          where: productAnd.length ? { [Op.and]: productAnd } : {},
          attributes: ['id', 'name', 'sku', 'status', 'created_at'],
          include: [
            {
              model: ProductVariant,
              as: 'variants',
              attributes: ['id', 'name', 'sku', 'is_active'],
              required: Boolean(product_variant_id),
            },
          ],
          subQuery: false,
          order: [['created_at', 'DESC']],
        })
      : [],
  ]);

  const unstocked = [];

  for (const box of boxes) {
    unstocked.push({
      id: box.id,
      inventory_id: null,
      has_inventory_record: false,
      product_id: box.id,
      raw_product_id: null,
      product_box_id: box.id,
      mixzo_product_id: null,
      product_type: 'PRODUCT_BOX',
      product_type_label: PRODUCT_TYPE_LABELS.PRODUCT_BOX,
      product_name: box.name,
      sku: box.sku,
      product_variant_id: null,
      variant_name: null,
      warehouse_id: null,
      warehouse_name: null,
      warehouse_code: null,
      quantity_on_hand: 0,
      quantity_reserved: 0,
      quantity_damaged: 0,
      available_quantity: 0,
      available_stock: 0,
      reorder_level: 0,
      stock_status: 'OUT_OF_STOCK',
      stock_status_label: STOCK_STATUS_LABELS.OUT_OF_STOCK,
      warehouse: null,
      product: {
        id: box.id,
        name: box.name,
        sku: box.sku,
        status: box.status,
        product_type: 'PRODUCT_BOX',
        product_type_label: PRODUCT_TYPE_LABELS.PRODUCT_BOX,
      },
      productVariant: null,
      productBox: {
        id: box.id,
        name: box.name,
        sku: box.sku,
        status: box.status,
      },
      mixzoProduct: null,
      created_at: box.created_at,
      updated_at: box.created_at,
    });
  }

  for (const mp of mixzoProducts) {
    unstocked.push({
      id: mp.id,
      inventory_id: null,
      has_inventory_record: false,
      product_id: mp.id,
      raw_product_id: null,
      product_box_id: null,
      mixzo_product_id: mp.id,
      product_type: 'MIXZO_PRODUCT',
      product_type_label: PRODUCT_TYPE_LABELS.MIXZO_PRODUCT,
      product_name: mp.name,
      sku: mp.sku,
      product_variant_id: null,
      variant_name: null,
      warehouse_id: null,
      warehouse_name: null,
      warehouse_code: null,
      quantity_on_hand: 0,
      quantity_reserved: 0,
      quantity_damaged: 0,
      available_quantity: 0,
      available_stock: 0,
      reorder_level: 0,
      stock_status: 'OUT_OF_STOCK',
      stock_status_label: STOCK_STATUS_LABELS.OUT_OF_STOCK,
      warehouse: null,
      product: {
        id: mp.id,
        name: mp.name,
        sku: mp.sku,
        status: mp.is_active ? 'ACTIVE' : 'INACTIVE',
        product_type: 'MIXZO_PRODUCT',
        product_type_label: PRODUCT_TYPE_LABELS.MIXZO_PRODUCT,
      },
      productVariant: null,
      productBox: null,
      mixzoProduct: {
        id: mp.id,
        name: mp.name,
        sku: mp.sku,
        is_active: mp.is_active,
      },
      created_at: mp.created_at,
      updated_at: mp.created_at,
    });
  }

  for (const prod of products) {
    const variants = prod.variants || [];
    if (variants.length > 0) {
      for (const variant of variants) {
        if (stockedVariantIds.has(variant.id)) continue;
        unstocked.push({
          id: variant.id,
          inventory_id: null,
          has_inventory_record: false,
          product_id: prod.id,
          raw_product_id: prod.id,
          product_box_id: null,
          mixzo_product_id: null,
          product_type: 'PRODUCT',
          product_type_label: PRODUCT_TYPE_LABELS.PRODUCT,
          product_name: prod.name,
          sku: variant.sku || prod.sku,
          product_variant_id: variant.id,
          variant_name: variant.name,
          warehouse_id: null,
          warehouse_name: null,
          warehouse_code: null,
          quantity_on_hand: 0,
          quantity_reserved: 0,
          quantity_damaged: 0,
          available_quantity: 0,
          available_stock: 0,
          reorder_level: 0,
          stock_status: 'OUT_OF_STOCK',
          stock_status_label: STOCK_STATUS_LABELS.OUT_OF_STOCK,
          warehouse: null,
          product: {
            id: prod.id,
            name: prod.name,
            sku: prod.sku,
            status: prod.status,
            product_type: 'PRODUCT',
            product_type_label: PRODUCT_TYPE_LABELS.PRODUCT,
          },
          productVariant: {
            id: variant.id,
            name: variant.name,
            sku: variant.sku,
            is_active: variant.is_active,
          },
          productBox: null,
          mixzoProduct: null,
          created_at: prod.created_at,
          updated_at: prod.created_at,
        });
      }
    } else if (!stockedProductIds.has(prod.id)) {
      unstocked.push({
        id: prod.id,
        inventory_id: null,
        has_inventory_record: false,
        product_id: prod.id,
        raw_product_id: prod.id,
        product_box_id: null,
        mixzo_product_id: null,
        product_type: 'PRODUCT',
        product_type_label: PRODUCT_TYPE_LABELS.PRODUCT,
        product_name: prod.name,
        sku: prod.sku,
        product_variant_id: null,
        variant_name: null,
        warehouse_id: null,
        warehouse_name: null,
        warehouse_code: null,
        quantity_on_hand: 0,
        quantity_reserved: 0,
        quantity_damaged: 0,
        available_quantity: 0,
        available_stock: 0,
        reorder_level: 0,
        stock_status: 'OUT_OF_STOCK',
        stock_status_label: STOCK_STATUS_LABELS.OUT_OF_STOCK,
        warehouse: null,
        product: {
          id: prod.id,
          name: prod.name,
          sku: prod.sku,
          status: prod.status,
          product_type: 'PRODUCT',
          product_type_label: PRODUCT_TYPE_LABELS.PRODUCT,
        },
        productVariant: null,
        productBox: null,
        mixzoProduct: null,
        created_at: prod.created_at,
        updated_at: prod.created_at,
      });
    }
  }

  return unstocked;
};

const summarizeUnifiedRows = (
  rows,
  catalogProductBoxes,
  catalogMixzoProducts,
  catalogStandardProducts
) => {
  const boxIds = new Set();
  const mixzoIds = new Set();
  const productIds = new Set();

  let stockedRecords = 0;
  let totalOnHand = 0;
  let totalReserved = 0;
  let totalDamaged = 0;
  let totalAvailable = 0;
  let lowStockProducts = 0;
  let outOfStockProducts = 0;
  let inStockProducts = 0;

  for (const row of rows) {
    if (row.has_inventory_record) {
      stockedRecords += 1;
    }

    if (row.product_type === 'PRODUCT_BOX' && row.product_id) {
      boxIds.add(row.product_id);
    } else if (row.product_type === 'MIXZO_PRODUCT' && row.product_id) {
      mixzoIds.add(row.product_id);
    } else if (row.product_type === 'PRODUCT' && row.product_id) {
      productIds.add(row.product_id);
    }

    const onHand = Number(row.quantity_on_hand || 0);
    const reserved = Number(row.quantity_reserved || 0);
    const damaged = Number(row.quantity_damaged || 0);
    const available = Number(row.available_quantity || 0);

    totalOnHand += onHand;
    totalReserved += reserved;
    totalDamaged += damaged;
    totalAvailable += Math.max(available, 0);

    if (row.stock_status === 'OUT_OF_STOCK') {
      outOfStockProducts += 1;
    } else if (row.stock_status === 'LOW_STOCK') {
      lowStockProducts += 1;
    } else {
      inStockProducts += 1;
    }
  }

  return {
    total_product_boxes: boxIds.size,
    total_mixzo_products: mixzoIds.size,
    total_standard_products: productIds.size,
    total_inventory_records: rows.length,
    stocked_inventory_records: stockedRecords,
    total_on_hand_stock: totalOnHand,
    total_available_stock: totalAvailable,
    total_reserved_stock: totalReserved,
    total_damaged_stock: totalDamaged,
    low_stock_products: lowStockProducts,
    out_of_stock_products: outOfStockProducts,
    in_stock_products: inStockProducts,
    catalog_counts: {
      product_boxes: catalogProductBoxes,
      mixzo_products: catalogMixzoProducts,
      standard_products: catalogStandardProducts,
    },
  };
};

const getUnifiedInventoryRows = async (
  filters = {},
  { lowStockOnly = false } = {}
) => {
  const { where, include } = buildInventoryQueryConfig(filters, { lowStockOnly });

  const [stockedRows, unstockedRows] = await Promise.all([
    Inventory.findAll({
      where,
      include,
      order: [['created_at', 'DESC']],
      subQuery: false,
    }),
    getUnstockedInventoryEntries(filters),
  ]);

  const combined = [...stockedRows.map(formatInventoryRecord), ...unstockedRows];

  if (lowStockOnly) {
    combined.sort((a, b) => {
      if (a.available_quantity !== b.available_quantity) {
        return a.available_quantity - b.available_quantity;
      }
      return new Date(b.created_at) - new Date(a.created_at);
    });
  } else {
    combined.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  return combined;
};

const hasActiveInventoryFilters = (filters = {}) =>
  Boolean(
    filters.warehouse_id ||
      filters.product_id ||
      filters.product_variant_id ||
      (filters.product_type && filters.product_type !== 'ALL') ||
      (filters.product_name && filters.product_name.trim()) ||
      (filters.sku && filters.sku.trim()) ||
      (filters.search && filters.search.trim()) ||
      (filters.stock_status && filters.stock_status !== 'ALL') ||
      filters.include_unstocked === false ||
      filters.include_unstocked === 'false'
  );

const getInventorySummaryFromSQL = async () => {
  const [
    [invStats],
    [unstockedStats],
    catalogProductBoxes,
    catalogMixzoProducts,
    catalogStandardProducts,
  ] = await Promise.all([
    sequelize.query(
      `
      SELECT
        COUNT(*)::INTEGER AS stocked_inventory_records,
        COUNT(DISTINCT product_box_id) FILTER (WHERE product_type = 'PRODUCT_BOX' AND product_box_id IS NOT NULL)::INTEGER AS stocked_boxes,
        COUNT(DISTINCT mixzo_product_id) FILTER (WHERE product_type = 'MIXZO_PRODUCT' AND mixzo_product_id IS NOT NULL)::INTEGER AS stocked_mixzo,
        COUNT(DISTINCT product_id) FILTER (WHERE product_type = 'PRODUCT' AND product_id IS NOT NULL)::INTEGER AS stocked_products,
        COALESCE(SUM(quantity_on_hand), 0)::INTEGER AS total_on_hand_stock,
        COALESCE(SUM(quantity_reserved), 0)::INTEGER AS total_reserved_stock,
        COALESCE(SUM(quantity_damaged), 0)::INTEGER AS total_damaged_stock,
        COALESCE(SUM(GREATEST(COALESCE(quantity_on_hand, 0) - COALESCE(quantity_reserved, 0) - COALESCE(quantity_damaged, 0), 0)), 0)::INTEGER AS total_available_stock,
        COUNT(*) FILTER (WHERE (COALESCE(quantity_on_hand, 0) - COALESCE(quantity_reserved, 0) - COALESCE(quantity_damaged, 0)) <= 0)::INTEGER AS stocked_out_of_stock,
        COUNT(*) FILTER (WHERE (COALESCE(quantity_on_hand, 0) - COALESCE(quantity_reserved, 0) - COALESCE(quantity_damaged, 0)) > 0 AND (COALESCE(quantity_on_hand, 0) - COALESCE(quantity_reserved, 0) - COALESCE(quantity_damaged, 0)) <= COALESCE(reorder_level, 0))::INTEGER AS low_stock_products,
        COUNT(*) FILTER (WHERE (COALESCE(quantity_on_hand, 0) - COALESCE(quantity_reserved, 0) - COALESCE(quantity_damaged, 0)) > COALESCE(reorder_level, 0))::INTEGER AS in_stock_products
      FROM inventories
      `,
      { type: QueryTypes.SELECT }
    ),
    sequelize.query(
      `
      SELECT
        (
          SELECT COUNT(*)::INTEGER
          FROM product_boxes pb
          WHERE NOT EXISTS (
            SELECT 1 FROM inventories i WHERE i.product_type = 'PRODUCT_BOX' AND i.product_box_id = pb.id
          )
        ) AS unstocked_boxes,
        (
          SELECT COUNT(*)::INTEGER
          FROM mixzo_products mp
          WHERE NOT EXISTS (
            SELECT 1 FROM inventories i WHERE i.product_type = 'MIXZO_PRODUCT' AND i.mixzo_product_id = mp.id
          )
        ) AS unstocked_mixzo,
        (
          SELECT COUNT(*)::INTEGER
          FROM product_variants pv
          WHERE NOT EXISTS (
            SELECT 1 FROM inventories i WHERE i.product_type = 'PRODUCT' AND i.product_variant_id = pv.id
          )
        ) AS unstocked_variants,
        (
          SELECT COUNT(*)::INTEGER
          FROM products p
          WHERE NOT EXISTS (
            SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id
          )
          AND NOT EXISTS (
            SELECT 1 FROM inventories i WHERE i.product_type = 'PRODUCT' AND i.product_id = p.id
          )
        ) AS unstocked_plain_products,
        (
          SELECT COUNT(*)::INTEGER
          FROM (
            SELECT DISTINCT product_id AS id
            FROM inventories
            WHERE product_type = 'PRODUCT' AND product_id IS NOT NULL
            UNION
            SELECT p.id
            FROM products p
            WHERE EXISTS (
              SELECT 1 FROM product_variants pv
              WHERE pv.product_id = p.id
                AND NOT EXISTS (
                  SELECT 1 FROM inventories i WHERE i.product_type = 'PRODUCT' AND i.product_variant_id = pv.id
                )
            )
            OR (
              NOT EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id)
              AND NOT EXISTS (SELECT 1 FROM inventories i WHERE i.product_type = 'PRODUCT' AND i.product_id = p.id)
            )
          ) AS standard_product_ids
        ) AS total_standard_products
      `,
      { type: QueryTypes.SELECT }
    ),
    ProductBox.count(),
    MixzoProduct.count(),
    Product.count(),
  ]);

  const unstockedEntries =
    (unstockedStats?.unstocked_boxes || 0) +
    (unstockedStats?.unstocked_mixzo || 0) +
    (unstockedStats?.unstocked_variants || 0) +
    (unstockedStats?.unstocked_plain_products || 0);

  return {
    total_product_boxes: Math.max(
      catalogProductBoxes,
      invStats?.stocked_boxes || 0
    ),
    total_mixzo_products: Math.max(
      catalogMixzoProducts,
      invStats?.stocked_mixzo || 0
    ),
    total_standard_products: unstockedStats?.total_standard_products || 0,
    total_inventory_records:
      (invStats?.stocked_inventory_records || 0) + unstockedEntries,
    stocked_inventory_records: invStats?.stocked_inventory_records || 0,
    total_on_hand_stock: invStats?.total_on_hand_stock || 0,
    total_available_stock: invStats?.total_available_stock || 0,
    total_reserved_stock: invStats?.total_reserved_stock || 0,
    total_damaged_stock: invStats?.total_damaged_stock || 0,
    low_stock_products: invStats?.low_stock_products || 0,
    out_of_stock_products:
      (invStats?.stocked_out_of_stock || 0) + unstockedEntries,
    in_stock_products: invStats?.in_stock_products || 0,
    catalog_counts: {
      product_boxes: catalogProductBoxes,
      mixzo_products: catalogMixzoProducts,
      standard_products: catalogStandardProducts,
    },
  };
};

const getInventorySummary = async (filters = {}) => {
  if (!hasActiveInventoryFilters(filters)) {
    return getInventorySummaryFromSQL();
  }

  const [
    rows,
    catalogProductBoxes,
    catalogMixzoProducts,
    catalogStandardProducts,
  ] = await Promise.all([
    getUnifiedInventoryRows(filters),
    ProductBox.count(),
    MixzoProduct.count(),
    Product.count(),
  ]);

  return summarizeUnifiedRows(
    rows,
    catalogProductBoxes,
    catalogMixzoProducts,
    catalogStandardProducts
  );
};

const getAllInventory = async (filters = {}) => {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(Math.max(Number(filters.limit) || 20, 1), 100);
  const offset = (page - 1) * limit;

  const [
    allRows,
    catalogProductBoxes,
    catalogMixzoProducts,
    catalogStandardProducts,
  ] = await Promise.all([
    getUnifiedInventoryRows(filters),
    ProductBox.count(),
    MixzoProduct.count(),
    Product.count(),
  ]);

  return {
    count: allRows.length,
    rows: allRows.slice(offset, offset + limit),
    summary: summarizeUnifiedRows(
      allRows,
      catalogProductBoxes,
      catalogMixzoProducts,
      catalogStandardProducts
    ),
  };
};

const getInventoryById = async (id, transaction) => {
  const inventory = await Inventory.findByPk(id, {
    include: getInventoryIncludes(),
    transaction,
  });

  if (!inventory) {
    throw createHttpError('Inventory record not found.', 404);
  }

  return formatInventoryRecord(inventory);
};

const getLowStockInventory = async (filters = {}) => {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(Math.max(Number(filters.limit) || 20, 1), 100);
  const offset = (page - 1) * limit;

  const allRows = await getUnifiedInventoryRows(filters, {
    lowStockOnly: true,
  });

  return {
    count: allRows.length,
    rows: allRows.slice(offset, offset + limit),
  };
};

const resolveInventoryTarget = async (data, transaction) => {
  const requestedType = data.product_type || null;
  const variantId = data.product_variant_id || null;
  const id = data.product_id;

  const validateStandardProduct = async (product) => {
    if (variantId) {
      const variant = await ProductVariant.findOne({
        where: { id: variantId, product_id: product.id },
        transaction,
      });

      if (!variant) {
        throw createHttpError(
          'Selected product variant does not belong to this product.',
          400
        );
      }
    }

    return {
      product_type: 'PRODUCT',
      product_id: product.id,
      product_box_id: null,
      mixzo_product_id: null,
      product_variant_id: variantId,
    };
  };

  if (requestedType === 'PRODUCT') {
    const product = await Product.findByPk(id, { transaction });
    if (!product) {
      throw createHttpError('Product not found.', 404);
    }
    return validateStandardProduct(product);
  }

  if (requestedType === 'PRODUCT_BOX') {
    if (variantId) {
      throw createHttpError(
        'Product boxes do not support product variants.',
        400
      );
    }
    const box = await ProductBox.findByPk(id, { transaction });
    if (!box) {
      throw createHttpError('Product box not found.', 404);
    }
    return {
      product_type: 'PRODUCT_BOX',
      product_id: null,
      product_box_id: box.id,
      mixzo_product_id: null,
      product_variant_id: null,
    };
  }

  if (requestedType === 'MIXZO_PRODUCT') {
    if (variantId) {
      throw createHttpError(
        'MIXZO products do not support product variants.',
        400
      );
    }
    const mixzo = await MixzoProduct.findByPk(id, { transaction });
    if (!mixzo) {
      throw createHttpError('MIXZO product not found.', 404);
    }
    return {
      product_type: 'MIXZO_PRODUCT',
      product_id: null,
      product_box_id: null,
      mixzo_product_id: mixzo.id,
      product_variant_id: null,
    };
  }

const product = await Product.findByPk(id, { transaction });
  if (product) {
    return validateStandardProduct(product);
  }

  const box = await ProductBox.findByPk(id, { transaction });
  if (box) {
    if (variantId) {
      throw createHttpError(
        'Product boxes do not support product variants.',
        400
      );
    }
    return {
      product_type: 'PRODUCT_BOX',
      product_id: null,
      product_box_id: box.id,
      mixzo_product_id: null,
      product_variant_id: null,
    };
  }

  const mixzo = await MixzoProduct.findByPk(id, { transaction });
  if (mixzo) {
    if (variantId) {
      throw createHttpError(
        'MIXZO products do not support product variants.',
        400
      );
    }
    return {
      product_type: 'MIXZO_PRODUCT',
      product_id: null,
      product_box_id: null,
      mixzo_product_id: mixzo.id,
      product_variant_id: null,
    };
  }

  throw createHttpError('Product not found.', 404);
};

const buildTargetWhere = (target, warehouseId) => ({
  product_type: target.product_type,
  product_id: target.product_id,
  product_box_id: target.product_box_id,
  mixzo_product_id: target.mixzo_product_id,
  product_variant_id: target.product_variant_id,
  warehouse_id: warehouseId,
});

const findLockedInventory = async (target, warehouseId, transaction) => {
  return Inventory.findOne({
    where: buildTargetWhere(target, warehouseId),
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

const findOrCreateInventory = async (target, warehouseId, data, transaction) => {
  let inventory = await findLockedInventory(target, warehouseId, transaction);

  if (!inventory) {
    inventory = await Inventory.create(
      {
        ...target,
        warehouse_id: warehouseId,
        ...(data.reorder_level !== undefined
          ? { reorder_level: Number(data.reorder_level) }
          : {}),
      },
      { transaction }
    );
  } else if (data.reorder_level !== undefined) {
    await inventory.update(
      { reorder_level: Number(data.reorder_level) },
      { transaction }
    );
  }

  return inventory;
};

const syncMixzoProductStock = async (target, transaction) => {
  if (target.product_type !== 'MIXZO_PRODUCT' || !target.mixzo_product_id) {
    return;
  }

  const records = await Inventory.findAll({
    where: {
      product_type: 'MIXZO_PRODUCT',
      mixzo_product_id: target.mixzo_product_id,
    },
    attributes: ['quantity_on_hand', 'quantity_reserved', 'quantity_damaged'],
    transaction,
  });

  const totalAvailable = records.reduce(
    (sum, r) => sum + Math.max(computeAvailableQuantity(r), 0),
    0
  );

  await MixzoProduct.update(
    { stock_quantity: totalAvailable },
    {
      where: { id: target.mixzo_product_id },
      transaction,
    }
  );
};

const createMovement = async (
  inventory,
  movement_type,
  quantity,
  data,
  transaction
) => {
  return StockMovement.create(
    {
      inventory_id: inventory.id,
      movement_type,
      quantity,
      reference_type: data.reference_type || null,
      reference_id: data.reference_id || null,
      source_warehouse_id: data.source_warehouse_id || null,
      destination_warehouse_id: data.destination_warehouse_id || null,
      notes: data.notes || null,
      performed_by: data.performed_by || null,
    },
    { transaction }
  );
};

const stockIn = async (data) => {
  return sequelize.transaction(async (transaction) => {
    const warehouseId = await resolveWarehouseId(
      data.warehouse_id,
      transaction,
      { createDefaultIfMissing: true }
    );
    const target = await resolveInventoryTarget(data, transaction);

    const inventory = await findOrCreateInventory(
      target,
      warehouseId,
      data,
      transaction
    );

    await inventory.increment('quantity_on_hand', {
      by: data.quantity,
      transaction,
    });

    await inventory.reload({ transaction });

    await createMovement(
      inventory,
      'STOCK_IN',
      data.quantity,
      data,
      transaction
    );

    await syncMixzoProductStock(target, transaction);

    return getInventoryById(inventory.id, transaction);
  });
};

const stockOut = async (data) => {
  return sequelize.transaction(async (transaction) => {
    const warehouseId = await resolveWarehouseId(
      data.warehouse_id,
      transaction
    );
    const target = await resolveInventoryTarget(data, transaction);

    const inventory = await findLockedInventory(
      target,
      warehouseId,
      transaction
    );

    if (!inventory) {
      throw createHttpError('Inventory record not found.', 404);
    }

    const available = computeAvailableQuantity(inventory);

    if (available < data.quantity) {
      throw createHttpError('Insufficient available stock.', 400);
    }

    await inventory.decrement('quantity_on_hand', {
      by: data.quantity,
      transaction,
    });

    await inventory.reload({ transaction });

    await createMovement(
      inventory,
      'STOCK_OUT',
      data.quantity,
      data,
      transaction
    );

    await syncMixzoProductStock(target, transaction);

    return getInventoryById(inventory.id, transaction);
  });
};

const reserveStock = async (data) => {
  return sequelize.transaction(async (transaction) => {
    const warehouseId = await resolveWarehouseId(
      data.warehouse_id,
      transaction
    );
    const target = await resolveInventoryTarget(data, transaction);

    const inventory = await findLockedInventory(
      target,
      warehouseId,
      transaction
    );

    if (!inventory) {
      throw createHttpError('Inventory record not found.', 404);
    }

    const available = computeAvailableQuantity(inventory);

    if (available < data.quantity) {
      throw createHttpError('Insufficient available stock to reserve.', 400);
    }

    await inventory.increment('quantity_reserved', {
      by: data.quantity,
      transaction,
    });

    await inventory.reload({ transaction });

    await createMovement(
      inventory,
      'RESERVE',
      data.quantity,
      data,
      transaction
    );

    await syncMixzoProductStock(target, transaction);

    return getInventoryById(inventory.id, transaction);
  });
};

const releaseStock = async (data) => {
  return sequelize.transaction(async (transaction) => {
    const warehouseId = await resolveWarehouseId(
      data.warehouse_id,
      transaction
    );
    const target = await resolveInventoryTarget(data, transaction);

    const inventory = await findLockedInventory(
      target,
      warehouseId,
      transaction
    );

    if (!inventory) {
      throw createHttpError('Inventory record not found.', 404);
    }

    if (inventory.quantity_reserved < data.quantity) {
      throw createHttpError('Reserved quantity is insufficient.', 400);
    }

    await inventory.decrement('quantity_reserved', {
      by: data.quantity,
      transaction,
    });

    await inventory.reload({ transaction });

    await createMovement(
      inventory,
      'RELEASE',
      data.quantity,
      data,
      transaction
    );

    await syncMixzoProductStock(target, transaction);

    return getInventoryById(inventory.id, transaction);
  });
};

const adjustStock = async (data) => {
  return sequelize.transaction(async (transaction) => {
    const warehouseId = await resolveWarehouseId(
      data.warehouse_id,
      transaction,
      { createDefaultIfMissing: true }
    );
    const target = await resolveInventoryTarget(data, transaction);

    const existing = await findLockedInventory(
      target,
      warehouseId,
      transaction
    );

    const isNewRecord = !existing;
    const inventory =
      existing ||
      (await findOrCreateInventory(target, warehouseId, data, transaction));

    const newQuantity = Number(
      data.quantity_on_hand !== undefined ? data.quantity_on_hand : data.quantity
    );

    if (
      newQuantity <
      inventory.quantity_reserved + inventory.quantity_damaged
    ) {
      throw createHttpError(
        'Adjusted quantity cannot be less than reserved and damaged stock.',
        400
      );
    }

    const previousQuantity = inventory.quantity_on_hand;
    const difference = Math.abs(newQuantity - previousQuantity);

    const updatePayload = { quantity_on_hand: newQuantity };
    if (data.reorder_level !== undefined) {
      updatePayload.reorder_level = Number(data.reorder_level);
    }

    if (difference === 0) {
      if (data.reorder_level !== undefined) {
        await inventory.update(
          { reorder_level: Number(data.reorder_level) },
          { transaction }
        );
      }
      await syncMixzoProductStock(target, transaction);
      return getInventoryById(inventory.id, transaction);
    }

    await inventory.update(updatePayload, { transaction });

    await createMovement(
      inventory,
      isNewRecord ? 'STOCK_IN' : 'ADJUSTMENT',
      difference,
      {
        ...data,
        notes:
          data.notes ||
          (isNewRecord
            ? `Initial stock set to ${newQuantity}`
            : `Stock adjusted from ${previousQuantity} to ${newQuantity}`),
      },
      transaction
    );

    await syncMixzoProductStock(target, transaction);

    return getInventoryById(inventory.id, transaction);
  });
};

const markDamagedStock = async (data) => {
  return sequelize.transaction(async (transaction) => {
    const warehouseId = await resolveWarehouseId(
      data.warehouse_id,
      transaction
    );
    const target = await resolveInventoryTarget(data, transaction);

    const inventory = await findLockedInventory(
      target,
      warehouseId,
      transaction
    );

    if (!inventory) {
      throw createHttpError('Inventory record not found.', 404);
    }

    const available = computeAvailableQuantity(inventory);

    if (available < data.quantity) {
      throw createHttpError(
        'Insufficient available stock to mark as damaged.',
        400
      );
    }

    await inventory.increment('quantity_damaged', {
      by: data.quantity,
      transaction,
    });

    await inventory.reload({ transaction });

    await createMovement(
      inventory,
      'DAMAGE',
      data.quantity,
      data,
      transaction
    );

    await syncMixzoProductStock(target, transaction);

    return getInventoryById(inventory.id, transaction);
  });
};

const transferStock = async (data) => {
  if (data.source_warehouse_id === data.destination_warehouse_id) {
    throw createHttpError(
      'Source and destination warehouses must be different.',
      400
    );
  }

  return sequelize.transaction(async (transaction) => {
    await getWarehouseById(data.source_warehouse_id, transaction);
    await getWarehouseById(data.destination_warehouse_id, transaction);
    const target = await resolveInventoryTarget(data, transaction);

    const source = await findLockedInventory(
      target,
      data.source_warehouse_id,
      transaction
    );

    if (!source) {
      throw createHttpError('Source inventory record not found.', 404);
    }

    const available = computeAvailableQuantity(source);

    if (available < data.quantity) {
      throw createHttpError(
        'Insufficient available stock for transfer.',
        400
      );
    }

    const destination = await findOrCreateInventory(
      target,
      data.destination_warehouse_id,
      {},
      transaction
    );

    await source.decrement('quantity_on_hand', {
      by: data.quantity,
      transaction,
    });

    await destination.increment('quantity_on_hand', {
      by: data.quantity,
      transaction,
    });

    await source.reload({ transaction });
    await destination.reload({ transaction });

    await createMovement(
      source,
      'TRANSFER_OUT',
      data.quantity,
      {
        ...data,
        source_warehouse_id: data.source_warehouse_id,
        destination_warehouse_id: data.destination_warehouse_id,
      },
      transaction
    );

    await createMovement(
      destination,
      'TRANSFER_IN',
      data.quantity,
      {
        ...data,
        source_warehouse_id: data.source_warehouse_id,
        destination_warehouse_id: data.destination_warehouse_id,
      },
      transaction
    );

    await syncMixzoProductStock(target, transaction);

    const [formattedSource, formattedDestination] = await Promise.all([
      getInventoryById(source.id, transaction),
      getInventoryById(destination.id, transaction),
    ]);

    return {
      source: formattedSource,
      destination: formattedDestination,
    };
  });
};

const getStockMovements = async ({
  inventory_id,
  warehouse_id,
  product_id,
  product_type,
  movement_type,
  search,
  page = 1,
  limit = 20,
} = {}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const andConditions = [];

  if (inventory_id) andConditions.push({ inventory_id });
  if (movement_type) andConditions.push({ movement_type });
  if (warehouse_id) {
    andConditions.push({ '$inventory.warehouse_id$': warehouse_id });
  }
  if (product_type && product_type !== 'ALL') {
    andConditions.push({ '$inventory.product_type$': product_type });
  }
  if (product_id) {
    andConditions.push({
      [Op.or]: [
        { '$inventory.product_id$': product_id },
        { '$inventory.product_box_id$': product_id },
        { '$inventory.mixzo_product_id$': product_id },
      ],
    });
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    andConditions.push({
      [Op.or]: [
        { '$inventory.product.name$': { [Op.iLike]: term } },
        { '$inventory.product.sku$': { [Op.iLike]: term } },
        { '$inventory.productVariant.name$': { [Op.iLike]: term } },
        { '$inventory.productVariant.sku$': { [Op.iLike]: term } },
        { '$inventory.productBox.name$': { [Op.iLike]: term } },
        { '$inventory.productBox.sku$': { [Op.iLike]: term } },
        { '$inventory.mixzoProduct.name$': { [Op.iLike]: term } },
        { '$inventory.mixzoProduct.sku$': { [Op.iLike]: term } },
        { reference_type: { [Op.iLike]: term } },
        { notes: { [Op.iLike]: term } },
      ],
    });
  }

  const result = await StockMovement.findAndCountAll({
    where: andConditions.length ? { [Op.and]: andConditions } : {},
    include: [
      {
        model: Inventory,
        as: 'inventory',
        required: true,
        include: getInventoryIncludes(),
      },
      {
        model: Warehouse,
        as: 'sourceWarehouse',
        attributes: ['id', 'name', 'code'],
        required: false,
      },
      {
        model: Warehouse,
        as: 'destinationWarehouse',
        attributes: ['id', 'name', 'code'],
        required: false,
      },
    ],
    order: [['created_at', 'DESC']],
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    subQuery: false,
    distinct: true,
  });

  return {
    count: result.count,
    rows: result.rows.map(formatStockMovement),
  };
};

module.exports = {
  createWarehouse,
  getAllWarehouses,
  getWarehouseById,
  updateWarehouse,
  deleteWarehouse,
  getInventoryProducts,
  getInventorySummary,
  getAllInventory,
  getInventoryById,
  getLowStockInventory,
  stockIn,
  stockOut,
  reserveStock,
  releaseStock,
  adjustStock,
  markDamagedStock,
  transferStock,
  getStockMovements,
};
