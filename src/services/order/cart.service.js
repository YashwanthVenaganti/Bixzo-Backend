const { Op } = require('sequelize');

const {
  sequelize,
  Cart,
  CartItem,
  Product,
  ProductBox,
  MixzoProduct,
  MixzoCustomBox,
  MixzoCustomBoxItem,
  Coupon,
} = require('../../models');

const couponService = require('../coupon.service');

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

const buildProductBoxDetails = (box) => {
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

  const price = Number(box.price);

  if (!Number.isFinite(price) || price < 0) {
    throw new Error('Invalid product box price');
  }

  return {
    resolvedItemType: 'PRODUCT_BOX',
    record: box,
    name: box.name,
    sku: box.sku || null,
    price,
    stock: null,
    snapshot: {
      name: box.name,
      sku: box.sku || null,
      price,
      product_box_id: box.id,
      image_url: box.image_url || null,
      product_type: 'PRODUCT_BOX',
    },
  };
};

const getItemDetails = async (itemType, referenceId, transaction) => {

if (itemType === 'PRODUCT_BOX') {
    const box = await ProductBox.findByPk(referenceId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    return buildProductBoxDetails(box);
  }

if (itemType === 'BIXZO_PRODUCT') {
    const product = await Product.findByPk(referenceId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!product) {
      const box = await ProductBox.findByPk(referenceId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (box) {
        return buildProductBoxDetails(box);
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

const getCart = async (userId) => {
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

  const totals = await getCartTotals(cart, userId);

  return {
    ...cart.toJSON(),
    ...totals,
  };
};

const addToCart = async (userId, data) => {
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
      transaction
    );

    const effectiveItemType = details.resolvedItemType || item_type;

    const existing = await CartItem.findOne({
      where: {
        cart_id: cart.id,
        item_type: effectiveItemType,
        reference_id,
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
        reference_id,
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

const updateCartItem = async (userId, itemId, quantity) => {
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
      transaction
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

const removeCartItem = async (userId, itemId) => {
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

    await item.destroy({ transaction });

    return {
      message: 'Cart item removed successfully',
    };
  });
};

const clearCart = async (userId) => {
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

    await CartItem.destroy({
      where: {
        cart_id: cart.id,
      },
      transaction,
    });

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
};
