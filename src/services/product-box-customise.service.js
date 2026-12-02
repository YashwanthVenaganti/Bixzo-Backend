const { Op } = require('sequelize');
const {
  sequelize,
  Cart,
  CartItem,
  Product,
  ProductImage,
  ProductBox,
  ProductBoxItem,
  ProductBoxCategory,
  CustomizedProductBox,
  CustomizedProductBoxItem,
} = require('../models');

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getEffectiveProductPrice = (product) => {
  const rawPrice =
    product.sale_price !== null && product.sale_price !== undefined
      ? product.sale_price
      : product.base_price;

  const price = Number(rawPrice);

  if (!Number.isFinite(price) || price < 0) {
    throw createHttpError(
      `Invalid price for product ${product.name || product.id}`,
      400
    );
  }

  return Number(price.toFixed(2));
};

const getCustomizedBoxIncludes = () => [
  {
    model: ProductBox,
    as: 'productBox',
    include: [
      {
        model: ProductBoxCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: ProductBoxCategory,
        as: 'subcategory_details',
        attributes: ['id', 'parent_id', 'name', 'slug'],
      },
      {
        model: ProductBoxCategory,
        as: 'sub_subcategory',
        attributes: ['id', 'parent_id', 'name', 'slug'],
      },
    ],
  },
  {
    model: CustomizedProductBoxItem,
    as: 'items',
    separate: true,
    order: [
      ['sort_order', 'ASC'],
      ['created_at', 'ASC'],
    ],
    include: [
      {
        model: Product,
        as: 'product',
        include: [
          {
            model: ProductImage,
            as: 'images',
            required: false,
            separate: true,
            order: [
              ['is_primary', 'DESC'],
              ['display_order', 'ASC'],
              ['created_at', 'ASC'],
            ],
          },
        ],
      },
    ],
  },
];

const formatCustomizedBoxResponse = (customizedBox) => {
  const data = customizedBox.toJSON();
  const basePrice = Number(data.base_price || 0);
  const removedAmount = Number(data.removed_amount || 0);
  const extraAmount = Number(data.extra_amount || 0);
  const totalPrice = Number(data.total_price || 0);

  return {
    ...data,
    base_price: basePrice,
    removed_amount: removedAmount,
    extra_amount: extraAmount,
    total_price: totalPrice,
    price: totalPrice,
    items: (data.items || []).map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      original_quantity: Number(item.original_quantity || 0),
      unit_price: Number(item.unit_price || 0),
      line_total: Number(item.line_total || 0),
    })),
  };
};

const findPublishedProductBox = async (productBoxId, transaction) => {
  const box = await ProductBox.findOne({
    where: {
      id: productBoxId,
      status: 'PUBLISHED',
    },
    include: [
      {
        model: ProductBoxCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: ProductBoxCategory,
        as: 'subcategory_details',
        attributes: ['id', 'parent_id', 'name', 'slug'],
      },
      {
        model: ProductBoxCategory,
        as: 'sub_subcategory',
        attributes: ['id', 'parent_id', 'name', 'slug'],
      },
      {
        model: ProductBoxItem,
        as: 'items',
        separate: true,
        order: [
          ['sort_order', 'ASC'],
          ['created_at', 'ASC'],
        ],
        include: [
          {
            model: Product,
            as: 'product',
            include: [
              {
                model: ProductImage,
                as: 'images',
                required: false,
                separate: true,
                order: [
                  ['is_primary', 'DESC'],
                  ['display_order', 'ASC'],
                  ['created_at', 'ASC'],
                ],
              },
            ],
          },
        ],
      },
    ],
    transaction,
  });

  if (!box) {
    throw createHttpError('Product box not found', 404);
  }

  return box;
};

const findActiveCustomization = async (
  userId,
  productBoxId,
  transaction = null,
  { customizedBoxId = null, lock = false } = {}
) => {
  if (!userId || (!productBoxId && !customizedBoxId)) {
    return null;
  }

  const where = {
    user_id: userId,
    status: { [Op.in]: ['ACTIVE', 'ADDED_TO_CART'] },
  };

  if (customizedBoxId) {
    where.id = customizedBoxId;
  }

  if (productBoxId) {
    where.product_box_id = productBoxId;
  }

  const customizedBox = await CustomizedProductBox.findOne({
    where,
    order: [['updated_at', 'DESC']],
    ...(transaction ? { transaction } : {}),
    ...(transaction && lock ? { lock: transaction.LOCK.UPDATE } : {}),
  });

  if (!customizedBox) {
    return null;
  }

  const items = await CustomizedProductBoxItem.findAll({
    where: { customized_product_box_id: customizedBox.id },
    order: [
      ['sort_order', 'ASC'],
      ['created_at', 'ASC'],
    ],
    include: [
      {
        model: Product,
        as: 'product',
        attributes: ['id', 'name', 'slug', 'sku', 'base_price', 'sale_price'],
        include: [
          {
            model: ProductImage,
            as: 'images',
            attributes: ['id', 'image_url', 'is_primary', 'display_order'],
            required: false,
            separate: true,
            order: [
              ['is_primary', 'DESC'],
              ['display_order', 'ASC'],
              ['created_at', 'ASC'],
            ],
          },
        ],
      },
    ],
    ...(transaction ? { transaction } : {}),
  });

  customizedBox.setDataValue('items', items);
  return customizedBox;
};

const buildCustomizedBoxSnapshot = (box, customizedBox) => {
  const totalPrice = Number(customizedBox.total_price || 0);
  const items =
    typeof customizedBox.get === 'function'
      ? customizedBox.get('items') || []
      : customizedBox.items || [];

  return {
    price: totalPrice,
    customized_product_box_id: customizedBox.id,
    is_customized: true,
    base_price: Number(customizedBox.base_price ?? box.price ?? 0),
    removed_amount: Number(customizedBox.removed_amount || 0),
    extra_amount: Number(customizedBox.extra_amount || 0),
    total_price: totalPrice,
    items: items.map((item) => ({
      product_id: item.product_id,
      name: item.product?.name || null,
      slug: item.product?.slug || null,
      sku: item.product?.sku || null,
      image_url: item.product?.images?.[0]?.image_url || null,
      quantity: Number(item.quantity),
      original_quantity: Number(item.original_quantity || 0),
      unit_price: Number(item.unit_price || 0),
      line_total: Number(item.line_total || 0),
      is_extra: Boolean(item.is_extra),
    })),
  };
};

const applyCustomizedBoxToCartItem = async (
  cartItem,
  box,
  customizedBox,
  transaction = null
) => {
  const unitPrice = Number(customizedBox.total_price || 0);
  const quantity = Number(cartItem.quantity || 1);

  cartItem.unit_price = unitPrice;
  cartItem.line_total = Number((unitPrice * quantity).toFixed(2));
  cartItem.item_snapshot = {
    ...(cartItem.item_snapshot || {}),
    name: box.name,
    sku: box.sku || null,
    product_box_id: box.id,
    image_url: box.image_url || null,
    product_type: 'PRODUCT_BOX',
    ...buildCustomizedBoxSnapshot(box, customizedBox),
  };

  await cartItem.save(transaction ? { transaction } : {});
};

const syncActiveCartProductBoxItem = async (
  userId,
  box,
  customizedBox,
  transaction
) => {
  const activeCart = await Cart.findOne({
    where: {
      user_id: userId,
      status: 'ACTIVE',
    },
    transaction,
  });

  if (!activeCart) {
    return;
  }

  const cartItem = await CartItem.findOne({
    where: {
      cart_id: activeCart.id,
      item_type: 'PRODUCT_BOX',
      reference_id: box.id,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!cartItem) {
    return;
  }

  await applyCustomizedBoxToCartItem(cartItem, box, customizedBox, transaction);

  if (customizedBox.status === 'ACTIVE') {
    customizedBox.status = 'ADDED_TO_CART';
    await customizedBox.save({ transaction });
  }
};

const getOrCreateActiveCustomization = async (
  userId,
  productBoxId,
  transaction
) => {
  const box = await findPublishedProductBox(productBoxId, transaction);

  let customizedBox = await CustomizedProductBox.findOne({
    where: {
      user_id: userId,
      product_box_id: productBoxId,
      status: { [Op.in]: ['ACTIVE', 'ADDED_TO_CART'] },
    },
    order: [['updated_at', 'DESC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (customizedBox) {
    return { customizedBox, box };
  }

  const basePrice = Number(Number(box.price || 0).toFixed(2));

  customizedBox = await CustomizedProductBox.create(
    {
      user_id: userId,
      product_box_id: productBoxId,
      base_price: basePrice,
      removed_amount: 0,
      extra_amount: 0,
      total_price: basePrice,
      status: 'ACTIVE',
    },
    { transaction }
  );

  const originalItems = box.items || [];
  if (originalItems.length > 0) {
    await CustomizedProductBoxItem.bulkCreate(
      originalItems.map((item, index) => {
        const unitPrice = item.product
          ? getEffectiveProductPrice(item.product)
          : 0;
        const quantity = Number(item.quantity);

        return {
          customized_product_box_id: customizedBox.id,
          product_id: item.product_id,
          quantity,
          original_quantity: quantity,
          unit_price: unitPrice,
          line_total: Number((unitPrice * quantity).toFixed(2)),
          is_extra: false,
          sort_order: item.sort_order ?? index,
        };
      }),
      { transaction }
    );
  }

  return { customizedBox, box };
};

const recalculateCustomizedBoxPricing = async (
  customizedBox,
  box,
  transaction
) => {
  const currentItems = await CustomizedProductBoxItem.findAll({
    where: {
      customized_product_box_id: customizedBox.id,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  const originalMap = new Map();
  for (const origItem of box.items || []) {
    const origUnitPrice = origItem.product
      ? getEffectiveProductPrice(origItem.product)
      : 0;

    originalMap.set(origItem.product_id, {
      origQty: Number(origItem.quantity),
      origUnitPrice,
    });
  }

  const currentMap = new Map();
  for (const currItem of currentItems) {
    currentMap.set(currItem.product_id, currItem);
  }

  let removedAmount = 0;
  let extraAmount = 0;

  for (const [productId, { origQty, origUnitPrice }] of originalMap.entries()) {
    const currItem = currentMap.get(productId);
    const currQty = currItem ? Number(currItem.quantity) : 0;

    if (currQty < origQty) {
      removedAmount += (origQty - currQty) * origUnitPrice;
    } else if (currQty > origQty) {
      const unitPrice = Number(currItem.unit_price || origUnitPrice);
      extraAmount += (currQty - origQty) * unitPrice;
    }
  }

  for (const [productId, currItem] of currentMap.entries()) {
    if (!originalMap.has(productId)) {
      extraAmount += Number(currItem.quantity) * Number(currItem.unit_price);
    }
  }

  const basePrice = Number(customizedBox.base_price || 0);
  const roundedRemoved = Number(removedAmount.toFixed(2));
  const roundedExtra = Number(extraAmount.toFixed(2));
  const totalPrice = Number(
    (Math.max(0, basePrice - roundedRemoved) + roundedExtra).toFixed(2)
  );

  customizedBox.removed_amount = roundedRemoved;
  customizedBox.extra_amount = roundedExtra;
  customizedBox.total_price = totalPrice;

  await customizedBox.save({ transaction });
};

const getCustomizedProductBox = async (productBoxId, userId = null) => {
  if (!userId) {
    const box = await findPublishedProductBox(productBoxId);
    const basePrice = Number(Number(box.price || 0).toFixed(2));
    const boxJson = box.toJSON();

    return {
      id: null,
      user_id: null,
      product_box_id: box.id,
      base_price: basePrice,
      removed_amount: 0,
      extra_amount: 0,
      total_price: basePrice,
      price: basePrice,
      status: 'PREVIEW',
      is_customized: false,
      is_guest: true,
      productBox: boxJson,
      items: (boxJson.items || []).map((item) => {
        const unitPrice = item.product ? getEffectiveProductPrice(item.product) : 0;
        const quantity = Number(item.quantity || 1);
        return {
          ...item,
          quantity,
          original_quantity: quantity,
          unit_price: unitPrice,
          line_total: Number((unitPrice * quantity).toFixed(2)),
          is_extra: false,
        };
      }),
    };
  }

  return sequelize.transaction(async (transaction) => {
    const { customizedBox } = await getOrCreateActiveCustomization(
      userId,
      productBoxId,
      transaction
    );

    const hydrated = await CustomizedProductBox.findByPk(customizedBox.id, {
      include: getCustomizedBoxIncludes(),
      transaction,
    });

    return formatCustomizedBoxResponse(hydrated);
  });
};

const addProductToCustomizedBox = async (productBoxId, data, userId) => {
  const addQuantity = Number(data.quantity || 1);

  if (!Number.isInteger(addQuantity) || addQuantity < 1) {
    throw createHttpError('Product quantity must be at least 1', 400);
  }

  return sequelize.transaction(async (transaction) => {
    const { customizedBox, box } = await getOrCreateActiveCustomization(
      userId,
      productBoxId,
      transaction
    );

    const product = await Product.findOne({
      where: {
        id: data.product_id,
        status: 'ACTIVE',
      },
      transaction,
    });

    if (!product) {
      throw createHttpError('Selected product not found or unavailable', 404);
    }

    const unitPrice = getEffectiveProductPrice(product);

    const existingItem = await CustomizedProductBoxItem.findOne({
      where: {
        customized_product_box_id: customizedBox.id,
        product_id: product.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const origBoxItem = (box.items || []).find(
      (item) => item.product_id === product.id
    );

    if (existingItem) {
      const newQuantity = Number(existingItem.quantity) + addQuantity;
      existingItem.quantity = newQuantity;
      existingItem.unit_price = unitPrice;
      existingItem.line_total = Number((unitPrice * newQuantity).toFixed(2));
      await existingItem.save({ transaction });
    } else {
      const maxSort = await CustomizedProductBoxItem.max('sort_order', {
        where: {
          customized_product_box_id: customizedBox.id,
        },
        transaction,
      });

      const nextSortOrder =
        maxSort !== null && maxSort !== undefined && Number.isFinite(Number(maxSort))
          ? Number(maxSort) + 1
          : 0;

      const origQty = origBoxItem ? Number(origBoxItem.quantity) : 0;

      await CustomizedProductBoxItem.create(
        {
          customized_product_box_id: customizedBox.id,
          product_id: product.id,
          quantity: addQuantity,
          original_quantity: origQty,
          unit_price: unitPrice,
          line_total: Number((unitPrice * addQuantity).toFixed(2)),
          is_extra: origQty === 0,
          sort_order: nextSortOrder,
        },
        { transaction }
      );
    }

    await recalculateCustomizedBoxPricing(customizedBox, box, transaction);

    const hydrated = await CustomizedProductBox.findByPk(customizedBox.id, {
      include: getCustomizedBoxIncludes(),
      transaction,
    });

    await syncActiveCartProductBoxItem(userId, box, hydrated, transaction);

    return formatCustomizedBoxResponse(hydrated);
  });
};

const removeProductFromCustomizedBox = async (
  productBoxId,
  productId,
  userId
) => {
  return sequelize.transaction(async (transaction) => {
    const { customizedBox, box } = await getOrCreateActiveCustomization(
      userId,
      productBoxId,
      transaction
    );

    const item = await CustomizedProductBoxItem.findOne({
      where: {
        customized_product_box_id: customizedBox.id,
        product_id: productId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!item) {
      throw createHttpError(
        'Product not found in customized product box',
        404
      );
    }

    await item.destroy({ transaction });

    await recalculateCustomizedBoxPricing(customizedBox, box, transaction);

    const hydrated = await CustomizedProductBox.findByPk(customizedBox.id, {
      include: getCustomizedBoxIncludes(),
      transaction,
    });

    await syncActiveCartProductBoxItem(userId, box, hydrated, transaction);

    return formatCustomizedBoxResponse(hydrated);
  });
};

module.exports = {
  getCustomizedProductBox,
  addProductToCustomizedBox,
  removeProductFromCustomizedBox,
  findActiveCustomization,
  buildCustomizedBoxSnapshot,
  applyCustomizedBoxToCartItem,
};
