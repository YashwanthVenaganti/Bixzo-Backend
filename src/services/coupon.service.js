const {
  sequelize,
  Coupon,
  CouponUsage,
  Cart,
  CartItem,
} = require('../models');

const normalizeCode = (code) => String(code || '').trim().toUpperCase();

const money = (value) => Number(Number(value || 0).toFixed(2));

const calculateDiscount = (coupon, subtotal) => {
  const value = Number(coupon.discount_value);
  let discount = 0;

  if (coupon.discount_type === 'PERCENTAGE') {
    discount = (subtotal * value) / 100;
  } else {
    discount = value;
  }

  if (coupon.max_discount_amount !== null) {
    discount = Math.min(discount, Number(coupon.max_discount_amount));
  }

  return money(Math.min(discount, subtotal));
};

const validateCoupon = async (coupon, userId, subtotal, transaction) => {
  if (!coupon || !coupon.is_active) {
    throw new Error('Invalid or inactive coupon');
  }

  const now = new Date();

  if (coupon.starts_at && now < new Date(coupon.starts_at)) {
    throw new Error('This coupon is not active yet');
  }

  if (coupon.expires_at && now > new Date(coupon.expires_at)) {
    throw new Error('This coupon has expired');
  }

  if (coupon.usage_limit !== null &&
      coupon.used_count >= coupon.usage_limit) {
    throw new Error('Coupon usage limit has been reached');
  }

  if (subtotal < Number(coupon.min_order_amount)) {
    throw new Error(
      `Minimum cart amount for this coupon is ${coupon.min_order_amount}`
    );
  }

  const userUsageCount = await CouponUsage.count({
    where: {
      coupon_id: coupon.id,
      user_id: userId,
    },
    transaction,
  });

  if (userUsageCount >= coupon.usage_per_user) {
    throw new Error('You have already used this coupon the maximum number of times');
  }

  return calculateDiscount(coupon, subtotal);
};

const createCoupon = async (data, adminId) => {
  const code = normalizeCode(data.code);

  const existing = await Coupon.findOne({ where: { code } });

  if (existing) {
    throw new Error('Coupon code already exists');
  }

  return Coupon.create({
    ...data,
    code,
    created_by: adminId,
    updated_by: adminId,
  });
};

const getCoupons = async () => {
  return Coupon.findAll({
    order: [['created_at', 'DESC']],
  });
};

const getCouponById = async (id) => {
  const coupon = await Coupon.findByPk(id);

  if (!coupon) throw new Error('Coupon not found');

  return coupon;
};

const updateCoupon = async (id, data, adminId) => {
  const coupon = await getCouponById(id);

  if (data.code) {
    const code = normalizeCode(data.code);

    const duplicate = await Coupon.findOne({
      where: { code },
    });

    if (duplicate && duplicate.id !== id) {
      throw new Error('Coupon code already exists');
    }

    data.code = code;
  }

  await coupon.update({
    ...data,
    updated_by: adminId,
  });

  return coupon;
};

const deleteCoupon = async (id) => {
  const coupon = await getCouponById(id);

  const usageCount = await CouponUsage.count({
    where: { coupon_id: id },
  });

  if (usageCount > 0) {
    throw new Error('This coupon has already been used. Deactivate it instead.');
  }

  await coupon.destroy();

  return { message: 'Coupon deleted successfully' };
};

const applyCoupon = async (userId, code) => {
  return sequelize.transaction(async (transaction) => {
    const cart = await Cart.findOne({
      where: {
        user_id: userId,
        status: 'ACTIVE',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const cartItems = cart
      ? await CartItem.findAll({
          where: { cart_id: cart.id },
          transaction,
          lock: transaction.LOCK.UPDATE,
        })
      : [];

    if (!cart || !cartItems.length) {
      throw new Error('Your cart is empty');
    }

    const subtotal = money(
      cartItems.reduce(
        (sum, item) => sum + Number(item.line_total),
        0
      )
    );

    const coupon = await Coupon.findOne({
      where: { code: normalizeCode(code) },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const discount = await validateCoupon(
      coupon,
      userId,
      subtotal,
      transaction
    );

    cart.coupon_id = coupon.id;
    await cart.save({ transaction });

    return {
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: Number(coupon.discount_value),
      },
      subtotal,
      discount_amount: discount,
      total_after_discount: money(subtotal - discount),
      message: 'Coupon applied successfully',
    };
  });
};

const removeCoupon = async (userId) => {
  const cart = await Cart.findOne({
    where: {
      user_id: userId,
      status: 'ACTIVE',
    },
  });

  if (!cart) throw new Error('Cart not found');

  cart.coupon_id = null;
  await cart.save();

  return { message: 'Coupon removed successfully' };
};

module.exports = {
  normalizeCode,
  calculateDiscount,
  validateCoupon,
  createCoupon,
  getCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
  applyCoupon,
  removeCoupon,
};