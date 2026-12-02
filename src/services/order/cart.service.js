const { randomUUID } = require('crypto');
const { Op } = require('sequelize');

const {
  sequelize,
  Cart,
  CartItem,
  GuestCart,
  GuestCartItem,
  Product,
  ProductImage,
  ProductCategory,
  ProductBox,
  ProductBoxCategory,
  CustomizedProductBox,
  MixzoProduct,
  MixzoProductImage,
  MixzoCategory,
  MixzoSubcategory,
  MixzoBoxTemplate,
  MixzoCustomBox,
  MixzoCustomBoxItem,
  Coupon,
} = require('../../models');

const couponService = require('../coupon.service');
const {
  findActiveCustomization,
  buildCustomizedBoxSnapshot,
  applyCustomizedBoxToCartItem,
} = require('../product-box-customise.service');
const {
  buildStandardBoxSnapshot,
  loadProductBoxItemsByBoxIds,
} = require('./order-summary.helper');

const reactivateCartIfNeeded = async (cart, transaction) => {
  if (cart.status !== 'ACTIVE') {
    await CartItem.destroy({
      where: { cart_id: cart.id },
      transaction,
    });

    cart.status = 'ACTIVE';
    cart.coupon_id = null;
    cart.checkout_details = {};
    await cart.save({ transaction });
  }

  return cart;
};

const getOrCreateCart = async (userId, transaction) => {
  let cart = await Cart.findOne({
    where: {
      user_id: userId,
      status: 'ACTIVE',
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (cart) {
    return cart;
  }

  cart = await Cart.findOne({
    where: { user_id: userId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (cart) {
    return reactivateCartIfNeeded(cart, transaction);
  }

  try {
    cart = await sequelize.transaction({ transaction }, async (savepoint) =>
      Cart.create(
        {
          user_id: userId,
          status: 'ACTIVE',
        },
        { transaction: savepoint }
      )
    );

    return cart;
  } catch (error) {
    if (error.name !== 'SequelizeUniqueConstraintError') {
      throw error;
    }

    const existingCart = await Cart.findOne({
      where: { user_id: userId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!existingCart) {
      throw error;
    }

    return reactivateCartIfNeeded(existingCart, transaction);
  }
};

const buildProductBoxDetails = async (
  box,
  userId = null,
  transaction = null,
  { customizedBox = null, markAddedToCart = false } = {}
) => {
  if (!box) {
    const error = new Error('Product box not found');
    error.statusCode = 404;
    throw error;
  }

  if (box.status !== 'PUBLISHED') {
    const error = new Error(
      `Product box is unavailable (status: ${box.status})`
    );
    error.statusCode = 400;
    throw error;
  }

  let resolvedCustomization = customizedBox;
  if (!resolvedCustomization && userId) {
    resolvedCustomization = await findActiveCustomization(
      userId,
      box.id,
      transaction,
      { lock: Boolean(transaction) }
    );
  }

  const price = resolvedCustomization
    ? Number(resolvedCustomization.total_price)
    : Number(box.price);

  if (!Number.isFinite(price) || price < 0) {
    throw new Error('Invalid product box price');
  }

  if (
    markAddedToCart &&
    resolvedCustomization &&
    resolvedCustomization.status === 'ACTIVE'
  ) {
    resolvedCustomization.status = 'ADDED_TO_CART';
    await resolvedCustomization.save(transaction ? { transaction } : {});
  }

  let boxSnapshotExtras = {};
  if (resolvedCustomization) {
    boxSnapshotExtras = buildCustomizedBoxSnapshot(box, resolvedCustomization);
  } else {
    const boxItemsMap = await loadProductBoxItemsByBoxIds(
      [box.id],
      transaction
    );
    boxSnapshotExtras = buildStandardBoxSnapshot(
      box,
      boxItemsMap.get(box.id) || []
    );
  }

  const snapshot = {
    name: box.name,
    sku: box.sku || null,
    price,
    product_box_id: box.id,
    image_url: box.image_url || box.images?.[0]?.url || null,
    product_type: 'PRODUCT_BOX',
    ...boxSnapshotExtras,
  };

  return {
    resolvedItemType: 'PRODUCT_BOX',
    resolvedReferenceId: box.id,
    record: box,
    name: box.name,
    sku: box.sku || null,
    price,
    stock: null,
    snapshot,
  };
};

const resolveProductBoxByReference = async (
  referenceId,
  userId,
  transaction
) => {
  let box = await ProductBox.findByPk(referenceId, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  let customizedBox = null;

  if (!box && userId) {
    customizedBox = await findActiveCustomization(userId, null, transaction, {
      customizedBoxId: referenceId,
      lock: true,
    });

    if (customizedBox) {
      box = await ProductBox.findByPk(customizedBox.product_box_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
    }
  }

  return { box, customizedBox };
};

const getItemDetails = async (
  itemType,
  referenceId,
  transaction,
  userId = null,
  options = {}
) => {
  if (itemType === 'PRODUCT_BOX') {
    const { box, customizedBox } = await resolveProductBoxByReference(
      referenceId,
      userId,
      transaction
    );

    return buildProductBoxDetails(box, userId, transaction, {
      ...options,
      customizedBox,
    });
  }

  if (itemType === 'BIXZO_PRODUCT') {
    const product = await Product.findByPk(referenceId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!product) {
      const { box, customizedBox } = await resolveProductBoxByReference(
        referenceId,
        userId,
        transaction
      );

      if (box) {
        return buildProductBoxDetails(box, userId, transaction, {
          ...options,
          customizedBox,
        });
      }

      const error = new Error('BIXZO product is unavailable');
      error.statusCode = 404;
      throw error;
    }

    if (product.status !== 'ACTIVE') {
      const error = new Error(
        `BIXZO product is unavailable (status: ${product.status})`
      );
      error.statusCode = 400;
      throw error;
    }

    const price = Number(product.sale_price ?? product.base_price);

    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Invalid BIXZO product price');
    }

    return {
      resolvedItemType: 'BIXZO_PRODUCT',
      record: product,
      name: product.name,
      sku: product.sku || null,
      price,
      stock: null,
      snapshot: {
        name: product.name,
        sku: product.sku || null,
        price,
        product_id: product.id,
        product_type: 'BIXZO_PRODUCT',
      },
    };
  }

  if (itemType === 'MIXZO_PRODUCT') {
    const product = await MixzoProduct.findByPk(referenceId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!product || !product.is_active) {
      throw new Error('MIXZO product is unavailable');
    }

    const price = Number(product.sale_price);

    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Invalid MIXZO product price');
    }

    return {
      record: product,
      name: product.name,
      sku: product.sku || null,
      price,
      stock: product.stock_quantity ?? null,
      snapshot: {
        name: product.name,
        sku: product.sku || null,
        price,
        product_id: product.id,
        product_type: 'MIXZO_PRODUCT',
      },
    };
  }

  if (itemType === 'MIXZO_CUSTOM_BOX') {
    const customBox = await MixzoCustomBox.findOne({
      where: {
        id: referenceId,
        status: { [Op.in]: ['DRAFT', 'READY', 'ADDED_TO_CART'] },
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!customBox) {
      throw new Error(
        'MIXZO custom box is unavailable or not ready'
      );
    }

    const customBoxItems = await MixzoCustomBoxItem.findAll({
      where: { custom_box_id: customBox.id },
      transaction,
    });

    const price = Number(customBox.total);

    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Invalid MIXZO custom box price');
    }

    return {
      record: customBox,
      name: customBox.box_name || 'MIXZO Custom Box',
      sku: null,
      price,
      stock: null,
      snapshot: {
        name: customBox.box_name || 'MIXZO Custom Box',
        custom_box_id: customBox.id,
        template_id: customBox.template_id,
        message: customBox.message,
        total: price,
        product_type: 'MIXZO_CUSTOM_BOX',
        items: customBoxItems.map((item) => ({
          product_id: item.product_id,
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
          line_total: Number(item.line_total),
        })),
      },
    };
  }

  throw new Error('Invalid cart item type');
};

const getCartTotals = async (cart, userId, transaction = null) => {
  const items = (cart.items || []).map((item) => ({
    ...item.toJSON(),
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    line_total: Number(item.line_total),
  }));

  const subtotal = Number(
    items
      .reduce((sum, item) => sum + item.line_total, 0)
      .toFixed(2)
  );

  let coupon = null;
  let discountAmount = 0;

  if (cart.coupon_id && subtotal > 0) {
    coupon = await Coupon.findByPk(cart.coupon_id, {
      transaction,
    });

    try {
      discountAmount = await couponService.validateCoupon(
        coupon,
        userId,
        subtotal,
        transaction
      );
    } catch (error) {
      cart.coupon_id = null;

      await cart.save(
        transaction ? { transaction } : {}
      );

      coupon = null;
      discountAmount = 0;
    }
  } else if (cart.coupon_id) {
    cart.coupon_id = null;

    await cart.save(
      transaction ? { transaction } : {}
    );
  }

  let remainingDiscount = discountAmount;

  const discountedItems = items.map((item, index) => {
    let itemDiscount = 0;

    if (subtotal > 0 && discountAmount > 0) {
      if (index === items.length - 1) {
        itemDiscount = remainingDiscount;
      } else {
        itemDiscount = Number(
          (
            (item.line_total / subtotal) *
            discountAmount
          ).toFixed(2)
        );
      }
    }

    itemDiscount = Math.max(
      0,
      Math.min(itemDiscount, item.line_total)
    );

    remainingDiscount = Number(
      (remainingDiscount - itemDiscount).toFixed(2)
    );

    const discountedLineTotal = Number(
      (item.line_total - itemDiscount).toFixed(2)
    );

    return {
      ...item,
      unit_price: item.unit_price,
      line_total: item.line_total,
      discount_amount: itemDiscount,
      discounted_unit_price:
        item.quantity > 0
          ? Number(
              (discountedLineTotal / item.quantity).toFixed(2)
            )
          : 0,
      discounted_line_total: discountedLineTotal,
    };
  });

  return {
    items: discountedItems,
    subtotal,
    discount_amount: discountAmount,
    total_after_discount: Number(
      (subtotal - discountAmount).toFixed(2)
    ),
    coupon: coupon
      ? {
          id: coupon.id,
          code: coupon.code,
          discount_type: coupon.discount_type,
          discount_value: Number(coupon.discount_value),
        }
      : null,
    total_items: items.reduce(
      (sum, item) => sum + item.quantity,
      0
    ),
  };
};

const syncCartProductBoxItems = async (cart, userId) => {
  for (const item of cart.items || []) {
    if (item.item_type !== 'PRODUCT_BOX') {
      continue;
    }

    const customizedBox = await findActiveCustomization(
      userId,
      item.reference_id
    );

    if (!customizedBox) {
      continue;
    }

    const customPrice = Number(customizedBox.total_price);
    const qty = Number(item.quantity || 1);
    const customLineTotal = Number((customPrice * qty).toFixed(2));
    const snapshotBoxId = item.item_snapshot?.customized_product_box_id;

    if (
      Number(item.unit_price) !== customPrice ||
      Number(item.line_total) !== customLineTotal ||
      snapshotBoxId !== customizedBox.id
    ) {
      const box = await ProductBox.findByPk(item.reference_id);
      if (box) {
        await applyCustomizedBoxToCartItem(item, box, customizedBox);
      }
    }
  }
};

const GUEST_CART_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const getGuestExpiryDate = () => new Date(Date.now() + GUEST_CART_TTL_MS);

const getOrCreateGuestCart = async (guestToken, transaction) => {
  let cart = await GuestCart.findOne({
    where: {
      guest_token: guestToken,
      status: 'ACTIVE',
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (cart) {
    cart.expires_at = getGuestExpiryDate();
    await cart.save({ transaction });
    return cart;
  }

  cart = await GuestCart.findOne({
    where: { guest_token: guestToken },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (cart) {
    await GuestCartItem.destroy({
      where: { guest_cart_id: cart.id },
      transaction,
    });
    cart.status = 'ACTIVE';
    cart.converted_user_id = null;
    cart.expires_at = getGuestExpiryDate();
    await cart.save({ transaction });
    return cart;
  }

  try {
    return await sequelize.transaction({ transaction }, async (savepoint) =>
      GuestCart.create(
        {
          guest_token: guestToken,
          status: 'ACTIVE',
          expires_at: getGuestExpiryDate(),
        },
        { transaction: savepoint }
      )
    );
  } catch (error) {
    if (error.name !== 'SequelizeUniqueConstraintError') {
      throw error;
    }

    const existing = await GuestCart.findOne({
      where: { guest_token: guestToken },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!existing) throw error;

    await GuestCartItem.destroy({
      where: { guest_cart_id: existing.id },
      transaction,
    });
    existing.status = 'ACTIVE';
    existing.converted_user_id = null;
    existing.expires_at = getGuestExpiryDate();
    await existing.save({ transaction });
    return existing;
  }
};

const hydrateGuestItems = async (rawItems = []) => {
  if (!rawItems.length) return [];

  const boxIds = [];
  const productIds = [];
  const mixzoProductIds = [];
  const mixzoCustomBoxIds = [];

  for (const item of rawItems) {
    if (item.item_type === 'PRODUCT_BOX') boxIds.push(item.reference_id);
    else if (item.item_type === 'BIXZO_PRODUCT') productIds.push(item.reference_id);
    else if (item.item_type === 'MIXZO_PRODUCT') mixzoProductIds.push(item.reference_id);
    else if (item.item_type === 'MIXZO_CUSTOM_BOX') mixzoCustomBoxIds.push(item.reference_id);
  }

  const [boxes, boxItemsMap, products, mixzoProducts, mixzoCustomBoxes] = await Promise.all([
    boxIds.length
      ? ProductBox.findAll({
          where: { id: { [Op.in]: [...new Set(boxIds)] } },
          include: [
            { model: ProductBoxCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: ProductBoxCategory, as: 'subcategory_details', attributes: ['id', 'name', 'slug'] },
            { model: ProductBoxCategory, as: 'sub_subcategory', attributes: ['id', 'name', 'slug'] },
          ],
        })
      : [],
    boxIds.length ? loadProductBoxItemsByBoxIds(boxIds) : new Map(),
    productIds.length
      ? Product.findAll({
          where: { id: { [Op.in]: [...new Set(productIds)] } },
          include: [
            { model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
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
        })
      : [],
    mixzoProductIds.length
      ? MixzoProduct.findAll({
          where: { id: { [Op.in]: [...new Set(mixzoProductIds)] } },
          include: [
            { model: MixzoCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: MixzoSubcategory, as: 'subcategory', attributes: ['id', 'name', 'slug'] },
            {
              model: MixzoProductImage,
              as: 'images',
              required: false,
              separate: true,
              order: [
                ['is_primary', 'DESC'],
                ['sort_order', 'ASC'],
                ['created_at', 'ASC'],
              ],
            },
          ],
        })
      : [],
    mixzoCustomBoxIds.length
      ? MixzoCustomBox.findAll({
          where: { id: { [Op.in]: [...new Set(mixzoCustomBoxIds)] } },
          include: [
            { model: MixzoBoxTemplate, as: 'template' },
            {
              model: MixzoCustomBoxItem,
              as: 'items',
              include: [
                {
                  model: MixzoProduct,
                  as: 'product',
                  include: [{ model: MixzoProductImage, as: 'images' }],
                },
              ],
            },
          ],
        })
      : [],
  ]);

  const boxMap = new Map(boxes.map((b) => [b.id, b]));
  const productMap = new Map(products.map((p) => [p.id, p]));
  const mixzoMap = new Map(mixzoProducts.map((m) => [m.id, m]));
  const mixzoCustomBoxMap = new Map(mixzoCustomBoxes.map((cb) => [cb.id, cb]));

  return rawItems.map((item) => {
    const json = typeof item.toJSON === 'function' ? item.toJSON() : { ...item };
    const quantity = Number(json.quantity);
    const unitPrice = Number(json.unit_price);
    const lineTotal = Number(json.line_total);

    const enriched = {
      ...json,
      quantity,
      unit_price: unitPrice,
      line_total: lineTotal,
      discount_amount: 0,
      discounted_unit_price: unitPrice,
      discounted_line_total: lineTotal,
    };

    if (json.item_type === 'PRODUCT_BOX') {
      const box = boxMap.get(json.reference_id);
      if (box) {
        const boxJson = box.toJSON();
        enriched.product_box = {
          ...boxJson,
          price: Number(boxJson.price),
          compare_at_price:
            boxJson.compare_at_price != null ? Number(boxJson.compare_at_price) : null,
          ...buildStandardBoxSnapshot(box, boxItemsMap.get(box.id) || []),
        };
      }
    } else if (json.item_type === 'BIXZO_PRODUCT') {
      const product = productMap.get(json.reference_id);
      if (product) {
        const pJson = product.toJSON();
        enriched.product = {
          ...pJson,
          base_price: Number(pJson.base_price),
          sale_price: pJson.sale_price != null ? Number(pJson.sale_price) : null,
        };
      }
    } else if (json.item_type === 'MIXZO_PRODUCT') {
      const mixzo = mixzoMap.get(json.reference_id);
      if (mixzo) {
        const mJson = mixzo.toJSON();
        enriched.mixzo_product = {
          ...mJson,
          price: Number(mJson.price),
          sale_price: Number(mJson.sale_price),
        };
      }
    } else if (json.item_type === 'MIXZO_CUSTOM_BOX') {
      const customBox = mixzoCustomBoxMap.get(json.reference_id);
      if (customBox) {
        const cbJson = customBox.toJSON();
        enriched.mixzo_custom_box = {
          ...cbJson,
          subtotal: Number(cbJson.subtotal),
          total: Number(cbJson.total),
        };
      }
    }

    return enriched;
  });
};

const getGuestCart = async (guestToken) => {
  if (!guestToken) {
    return {
      is_guest: true,
      requires_login_for_checkout: true,
      guest_token: null,
      items: [],
      subtotal: 0,
      discount_amount: 0,
      total_after_discount: 0,
      coupon: null,
      total_items: 0,
    };
  }

  const cart = await GuestCart.findOne({
    where: {
      guest_token: guestToken,
      status: 'ACTIVE',
      [Op.or]: [
        { expires_at: null },
        { expires_at: { [Op.gt]: new Date() } },
      ],
    },
    include: [
      {
        model: GuestCartItem,
        as: 'items',
      },
    ],
    order: [[{ model: GuestCartItem, as: 'items' }, 'created_at', 'ASC']],
  });

  if (!cart) {
    return {
      is_guest: true,
      requires_login_for_checkout: true,
      guest_token: guestToken,
      items: [],
      subtotal: 0,
      discount_amount: 0,
      total_after_discount: 0,
      coupon: null,
      total_items: 0,
    };
  }

  const items = await hydrateGuestItems(cart.items || []);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.line_total, 0).toFixed(2)
  );
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    ...cart.toJSON(),
    is_guest: true,
    requires_login_for_checkout: true,
    items,
    subtotal,
    discount_amount: 0,
    total_after_discount: subtotal,
    coupon: null,
    total_items: totalItems,
  };
};

const addToGuestCart = async (guestToken, data) => {
  const { item_type, reference_id } = data;
  const quantity = Number(data.quantity || 1);

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Quantity must be a positive integer');
  }

  const token = guestToken || randomUUID();

  const savedItem = await sequelize.transaction(async (transaction) => {
    const cart = await getOrCreateGuestCart(token, transaction);
    const details = await getItemDetails(
      item_type,
      reference_id,
      transaction,
      null,
      { markAddedToCart: false }
    );

    const effectiveItemType = details.resolvedItemType || item_type;
    const effectiveReferenceId = details.resolvedReferenceId || reference_id;

    const existing = await GuestCartItem.findOne({
      where: {
        guest_cart_id: cart.id,
        item_type: effectiveItemType,
        reference_id: effectiveReferenceId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const newQuantity = quantity + (existing?.quantity || 0);

    if (
      details.stock !== null &&
      details.stock !== undefined &&
      newQuantity > Number(details.stock)
    ) {
      throw new Error(`Insufficient stock for ${details.name}`);
    }

    const lineTotal = Number((details.price * newQuantity).toFixed(2));

    if (existing) {
      existing.quantity = newQuantity;
      existing.unit_price = details.price;
      existing.line_total = lineTotal;
      existing.item_snapshot = details.snapshot;
      await existing.save({ transaction });
      return existing;
    }

    return GuestCartItem.create(
      {
        guest_cart_id: cart.id,
        item_type: effectiveItemType,
        reference_id: effectiveReferenceId,
        quantity,
        unit_price: details.price,
        line_total: Number((details.price * quantity).toFixed(2)),
        item_snapshot: details.snapshot,
      },
      { transaction }
    );
  });

  const cart = await getGuestCart(token);

  return {
    ...savedItem.toJSON(),
    guest_token: token,
    is_guest: true,
    requires_login_for_checkout: true,
    cart,
  };
};

const updateGuestCartItem = async (guestToken, itemId, quantity) => {
  if (!guestToken) {
    const error = new Error('Guest cart token is required');
    error.statusCode = 400;
    throw error;
  }

  const parsedQuantity = Number(quantity);
  if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
    throw new Error('Quantity must be a positive integer');
  }

  const updatedItem = await sequelize.transaction(async (transaction) => {
    const cart = await GuestCart.findOne({
      where: {
        guest_token: guestToken,
        status: 'ACTIVE',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!cart) {
      const error = new Error('Cart not found');
      error.statusCode = 404;
      throw error;
    }

    const item = await GuestCartItem.findOne({
      where: {
        id: itemId,
        guest_cart_id: cart.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!item) {
      const error = new Error('Cart item not found');
      error.statusCode = 404;
      throw error;
    }

    const details = await getItemDetails(
      item.item_type,
      item.reference_id,
      transaction,
      null
    );

    if (
      details.stock !== null &&
      details.stock !== undefined &&
      parsedQuantity > Number(details.stock)
    ) {
      throw new Error(`Insufficient stock for ${details.name}`);
    }

    item.quantity = parsedQuantity;
    item.unit_price = details.price;
    item.line_total = Number((details.price * parsedQuantity).toFixed(2));
    item.item_snapshot = details.snapshot;
    await item.save({ transaction });

    return item;
  });

  const cart = await getGuestCart(guestToken);

  return {
    ...updatedItem.toJSON(),
    guest_token: guestToken,
    is_guest: true,
    cart,
  };
};

const removeGuestCartItem = async (guestToken, itemId) => {
  if (!guestToken) {
    const error = new Error('Guest cart token is required');
    error.statusCode = 400;
    throw error;
  }

  await sequelize.transaction(async (transaction) => {
    const cart = await GuestCart.findOne({
      where: {
        guest_token: guestToken,
        status: 'ACTIVE',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!cart) {
      const error = new Error('Cart not found');
      error.statusCode = 404;
      throw error;
    }

    const item = await GuestCartItem.findOne({
      where: {
        id: itemId,
        guest_cart_id: cart.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!item) {
      const error = new Error('Cart item not found');
      error.statusCode = 404;
      throw error;
    }

    await item.destroy({ transaction });
  });

  return {
    guest_token: guestToken,
    is_guest: true,
    message: 'Cart item removed successfully',
    cart: await getGuestCart(guestToken),
  };
};

const clearGuestCart = async (guestToken) => {
  if (!guestToken) {
    return {
      guest_token: null,
      is_guest: true,
      message: 'Cart is already empty',
    };
  }

  const cart = await GuestCart.findOne({
    where: {
      guest_token: guestToken,
      status: 'ACTIVE',
    },
  });

  if (!cart) {
    return {
      guest_token: guestToken,
      is_guest: true,
      message: 'Cart is already empty',
    };
  }

  await GuestCartItem.destroy({
    where: { guest_cart_id: cart.id },
  });

  return {
    guest_token: guestToken,
    is_guest: true,
    message: 'Cart cleared successfully',
  };
};

const mergeGuestCartToUser = async (userId, guestToken) => {
  if (!userId || !guestToken) {
    return { merged: false, merged_items_count: 0, skipped_items: [] };
  }

  return sequelize.transaction(async (transaction) => {
    await MixzoCustomBox.update(
      { user_id: userId, guest_token: null },
      {
        where: {
          guest_token: guestToken,
          user_id: null,
        },
        transaction,
      }
    );

    const guestCart = await GuestCart.findOne({
      where: {
        guest_token: guestToken,
        status: 'ACTIVE',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!guestCart) {
      return { merged: false, merged_items_count: 0, skipped_items: [] };
    }

    const guestItems = await GuestCartItem.findAll({
      where: { guest_cart_id: guestCart.id },
      order: [['created_at', 'ASC']],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!guestItems.length) {
      guestCart.status = 'CONVERTED';
      guestCart.converted_user_id = userId;
      await guestCart.save({ transaction });
      return { merged: false, merged_items_count: 0, skipped_items: [] };
    }

    const userCart = await getOrCreateCart(userId, transaction);
    let mergedItemsCount = 0;
    const skippedItems = [];

    for (const guestItem of guestItems) {
      if (guestItem.item_type === 'MIXZO_CUSTOM_BOX') {
        await MixzoCustomBox.update(
          { user_id: userId, guest_token: null },
          {
            where: {
              id: guestItem.reference_id,
              user_id: null,
            },
            transaction,
          }
        );
      }

      let details;
      try {
        details = await getItemDetails(
          guestItem.item_type,
          guestItem.reference_id,
          transaction,
          userId,
          { markAddedToCart: true }
        );
      } catch (err) {
        skippedItems.push({
          item_type: guestItem.item_type,
          reference_id: guestItem.reference_id,
          reason: err.message,
        });
        continue;
      }

      const effectiveItemType = details.resolvedItemType || guestItem.item_type;
      const effectiveReferenceId = details.resolvedReferenceId || guestItem.reference_id;

      const existingUserItem = await CartItem.findOne({
        where: {
          cart_id: userCart.id,
          item_type: effectiveItemType,
          reference_id: effectiveReferenceId,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      let targetQty = Number(guestItem.quantity) + (existingUserItem?.quantity || 0);

      if (details.stock !== null && details.stock !== undefined) {
        const availableStock = Number(details.stock);
        if (availableStock <= 0) {
          skippedItems.push({
            item_type: effectiveItemType,
            reference_id: effectiveReferenceId,
            reason: `Out of stock for ${details.name}`,
          });
          continue;
        }
        targetQty = Math.min(targetQty, availableStock);
      }

      targetQty = Math.min(targetQty, 50);
      const lineTotal = Number((details.price * targetQty).toFixed(2));

      if (existingUserItem) {
        existingUserItem.quantity = targetQty;
        existingUserItem.unit_price = details.price;
        existingUserItem.line_total = lineTotal;
        existingUserItem.item_snapshot = details.snapshot;
        await existingUserItem.save({ transaction });
      } else {
        await CartItem.create(
          {
            cart_id: userCart.id,
            item_type: effectiveItemType,
            reference_id: effectiveReferenceId,
            quantity: targetQty,
            unit_price: details.price,
            line_total: lineTotal,
            item_snapshot: details.snapshot,
          },
          { transaction }
        );
      }

      mergedItemsCount += 1;
    }

    guestCart.status = 'CONVERTED';
    guestCart.converted_user_id = userId;
    await guestCart.save({ transaction });

    return {
      merged: mergedItemsCount > 0,
      merged_items_count: mergedItemsCount,
      skipped_items: skippedItems,
    };
  });
};

const getCart = async (userId, guestToken = null) => {
  if (!userId) {
    return getGuestCart(guestToken);
  }

  if (guestToken) {
    await mergeGuestCartToUser(userId, guestToken);
  }
  const cart = await Cart.findOne({
    where: {
      user_id: userId,
      status: 'ACTIVE',
    },
    include: [
      {
        model: CartItem,
        as: 'items',
      },
    ],
  });

  if (!cart) {
    return {
      items: [],
      subtotal: 0,
      discount_amount: 0,
      total_after_discount: 0,
      coupon: null,
      total_items: 0,
    };
  }

  await syncCartProductBoxItems(cart, userId);

  const totals = await getCartTotals(cart, userId);

  return {
    ...cart.toJSON(),
    ...totals,
  };
};

const addToCart = async (userId, data, guestToken = null) => {
  if (!userId) {
    return addToGuestCart(guestToken, data);
  }

  if (guestToken) {
    await mergeGuestCartToUser(userId, guestToken);
  }

  const { item_type, reference_id } = data;
  const quantity = Number(data.quantity || 1);

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Quantity must be a positive integer');
  }

  return sequelize.transaction(async (transaction) => {
    const cart = await getOrCreateCart(userId, transaction);

    const details = await getItemDetails(
      item_type,
      reference_id,
      transaction,
      userId,
      { markAddedToCart: true }
    );

    const effectiveItemType = details.resolvedItemType || item_type;
    const effectiveReferenceId = details.resolvedReferenceId || reference_id;

    const existing = await CartItem.findOne({
      where: {
        cart_id: cart.id,
        item_type: effectiveItemType,
        reference_id: effectiveReferenceId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const newQuantity = quantity + (existing?.quantity || 0);

    if (
      details.stock !== null &&
      details.stock !== undefined &&
      newQuantity > Number(details.stock)
    ) {
      throw new Error(`Insufficient stock for ${details.name}`);
    }

    const lineTotal = Number(
      (details.price * newQuantity).toFixed(2)
    );

    if (existing) {
      existing.quantity = newQuantity;
      existing.unit_price = details.price;
      existing.line_total = lineTotal;
      existing.item_snapshot = details.snapshot;

      await existing.save({ transaction });

      return existing;
    }

    return CartItem.create(
      {
        cart_id: cart.id,
        item_type: effectiveItemType,
        reference_id: effectiveReferenceId,
        quantity,
        unit_price: details.price,
        line_total: Number(
          (details.price * quantity).toFixed(2)
        ),
        item_snapshot: details.snapshot,
      },
      { transaction }
    );
  });
};

const updateCartItem = async (userId, itemId, quantity, guestToken = null) => {
  if (!userId) {
    return updateGuestCartItem(guestToken, itemId, quantity);
  }

  const parsedQuantity = Number(quantity);

  if (
    !Number.isInteger(parsedQuantity) ||
    parsedQuantity < 1
  ) {
    throw new Error('Quantity must be a positive integer');
  }

  return sequelize.transaction(async (transaction) => {
    const cart = await Cart.findOne({
      where: {
        user_id: userId,
        status: 'ACTIVE',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!cart) {
      throw new Error('Cart not found');
    }

    const item = await CartItem.findOne({
      where: {
        id: itemId,
        cart_id: cart.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!item) {
      throw new Error('Cart item not found');
    }

    const details = await getItemDetails(
      item.item_type,
      item.reference_id,
      transaction,
      userId
    );

    if (
      details.stock !== null &&
      details.stock !== undefined &&
      parsedQuantity > Number(details.stock)
    ) {
      throw new Error(`Insufficient stock for ${details.name}`);
    }

    item.quantity = parsedQuantity;
    item.unit_price = details.price;
    item.line_total = Number(
      (details.price * parsedQuantity).toFixed(2)
    );
    item.item_snapshot = details.snapshot;

    await item.save({ transaction });

    return item;
  });
};

const removeCartItem = async (userId, itemId, guestToken = null) => {
  if (!userId) {
    return removeGuestCartItem(guestToken, itemId);
  }

  return sequelize.transaction(async (transaction) => {
    const cart = await Cart.findOne({
      where: {
        user_id: userId,
        status: 'ACTIVE',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!cart) {
      throw new Error('Cart not found');
    }

    const item = await CartItem.findOne({
      where: {
        id: itemId,
        cart_id: cart.id,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!item) {
      throw new Error('Cart item not found');
    }

    const removedType = item.item_type;
    const removedReferenceId = item.reference_id;

    await item.destroy({ transaction });

    if (removedType === 'PRODUCT_BOX') {
      await CustomizedProductBox.update(
        { status: 'ACTIVE' },
        {
          where: {
            user_id: userId,
            product_box_id: removedReferenceId,
            status: 'ADDED_TO_CART',
          },
          transaction,
        }
      );
    }

    return {
      message: 'Cart item removed successfully',
    };
  });
};

const clearCart = async (userId, guestToken = null) => {
  if (!userId) {
    return clearGuestCart(guestToken);
  }

  return sequelize.transaction(async (transaction) => {
    const cart = await Cart.findOne({
      where: {
        user_id: userId,
        status: 'ACTIVE',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!cart) {
      return {
        message: 'Cart is already empty',
      };
    }

    const boxItems = await CartItem.findAll({
      where: {
        cart_id: cart.id,
        item_type: 'PRODUCT_BOX',
      },
      attributes: ['reference_id'],
      transaction,
    });

    await CartItem.destroy({
      where: {
        cart_id: cart.id,
      },
      transaction,
    });

    const boxIds = boxItems.map((i) => i.reference_id).filter(Boolean);
    if (boxIds.length > 0) {
      await CustomizedProductBox.update(
        { status: 'ACTIVE' },
        {
          where: {
            user_id: userId,
            product_box_id: { [Op.in]: boxIds },
            status: 'ADDED_TO_CART',
          },
          transaction,
        }
      );
    }

    cart.coupon_id = null;

    await cart.save({ transaction });

    return {
      message: 'Cart cleared successfully',
    };
  });
};

const applyCouponToCart = async (userId, code) => {
  return couponService.applyCoupon(userId, code);
};

const removeCouponFromCart = async (userId) => {
  return couponService.removeCoupon(userId);
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCouponToCart,
  removeCouponFromCart,
  mergeGuestCartToUser,
};
