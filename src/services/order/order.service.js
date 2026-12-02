
const { randomUUID } = require('crypto');
const { Op } = require('sequelize');

const {
  sequelize,
  User,
  Cart,
  CartItem,
  Product,
  ProductImage,
  ProductBox,
  ProductBoxCategory,
  MixzoProduct,
  MixzoProductImage,
  MixzoBoxTemplate,
  MixzoCustomBox,
  MixzoCustomBoxItem,
  Order,
  OrderItem,
  Invoice,
  Payment,
  Coupon,
  CouponUsage,
} = require('../../models');

const invoiceService = require('./invoice.service');
const emailService = require('./order-email.service');
const paymentService = require('./payment.service');
const couponService = require('../coupon.service');
const {
  findActiveCustomization,
  buildCustomizedBoxSnapshot,
} = require('../product-box-customise.service');
const {
  createHttpError,
  formatDateOnly,
  normalizeContactDetails,
  normalizeDeliveryAddress,
  buildShippingAddressSnapshot,
  distributeDiscountAcrossItems,
  buildStandardBoxSnapshot,
  loadProductBoxItemsByBoxIds,
  enrichOrdersWithProductBoxDetails,
  buildOrderResponsePayload,
} = require('./order-summary.helper');

// ==========================================
// GENERATE ORDER NUMBER
// ==========================================

const generateOrderNumber = () => {
  const date = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '');

  return `BIX-${date}-${randomUUID().slice(0, 8).toUpperCase()}`;
};

// ==========================================
// PROCESS INVOICE AND EMAIL
// ==========================================

const processInvoiceAndEmail = async (order, user) => {
  let invoice = null;
  let invoiceEmailSent = false;
  let invoiceError = null;

  try {
    invoice = await invoiceService.generateAndSaveInvoice(order.id);

    const recipientEmail = order.shipping_address?.email || user.email;
    const recipientName = order.shipping_address?.name || user.first_name;

    await emailService.sendInvoiceEmail({
      email: recipientEmail,
      customerName: recipientName,
      orderNumber: order.order_number,
      invoiceNumber: invoice.invoice_number,
      invoiceUrl: invoice.invoice_url,
    });

    invoice.email_status = 'SENT';
    invoice.emailed_at = new Date();

    await invoice.save();

    invoiceEmailSent = true;
  } catch (error) {
    invoiceError = error.message;

    if (invoice) {
      invoice.email_status = 'FAILED';
      await invoice.save().catch(() => {});
    }

    console.error('Invoice processing failed:', error.message);
  }

  return {
    invoice,
    invoice_email_sent: invoiceEmailSent,
    invoice_error: invoiceError,
  };
};

// ==========================================
// CHECKOUT STEP HELPERS
// ==========================================

const getActiveCartWithItems = async (userId, transaction, lock = true) => {
  const cart = await Cart.findOne({
    where: {
      user_id: userId,
      status: 'ACTIVE',
    },
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
  });

  if (!cart) {
    throw createHttpError('Your cart is empty', 400);
  }

  const cartItems = await CartItem.findAll({
    where: { cart_id: cart.id },
    order: [['created_at', 'ASC']],
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
  });

  if (!cartItems.length) {
    throw createHttpError('Your cart is empty', 400);
  }

  return { cart, cartItems };
};

// ==========================================
// STEP 1: SAVE CHECKOUT CONTACT DETAILS
// ==========================================

const saveCheckoutContact = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError('Customer not found', 404);
  }

  return sequelize.transaction(async (transaction) => {
    const { cart } = await getActiveCartWithItems(userId, transaction);
    const contactDetails = normalizeContactDetails(data);
    const currentDetails = cart.checkout_details || {};

    cart.checkout_details = {
      ...currentDetails,
      contact_details: contactDetails,
      updated_at: new Date().toISOString(),
    };

    await cart.save({ transaction });

    return {
      cart_id: cart.id,
      step: 'CONTACT_SAVED',
      contact_details: contactDetails,
      checkout_details: cart.checkout_details,
    };
  });
};

// ==========================================
// STEP 2: SAVE CHECKOUT DELIVERY ADDRESS
// ==========================================

const saveCheckoutAddress = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError('Customer not found', 404);
  }

  return sequelize.transaction(async (transaction) => {
    const { cart } = await getActiveCartWithItems(userId, transaction);
    const deliveryAddress = normalizeDeliveryAddress(data);
    const currentDetails = cart.checkout_details || {};

    cart.checkout_details = {
      ...currentDetails,
      delivery_address: deliveryAddress,
      updated_at: new Date().toISOString(),
    };

    await cart.save({ transaction });

    return {
      cart_id: cart.id,
      step: 'ADDRESS_SAVED',
      delivery_address: deliveryAddress,
      checkout_details: cart.checkout_details,
    };
  });
};

// ==========================================
// STEP 3: SAVE DELIVERY DATE & TIME SLOT + RETURN ORDER SUMMARY
// ==========================================

const saveCheckoutSchedule = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError('Customer not found', 404);
  }

  const formattedDate = formatDateOnly(data.delivery_date);
  if (!formattedDate) {
    throw createHttpError('Invalid delivery date', 400);
  }

  const todayUTC = new Date().toISOString().slice(0, 10);
  if (formattedDate < todayUTC) {
    throw createHttpError('Delivery date cannot be in the past', 400);
  }

  await sequelize.transaction(async (transaction) => {
    const { cart } = await getActiveCartWithItems(userId, transaction);
    const currentDetails = cart.checkout_details || {};

    const updatedDetails = {
      ...currentDetails,
      delivery_schedule: {
        delivery_date: formattedDate,
        time_slot: String(data.time_slot).trim(),
      },
      updated_at: new Date().toISOString(),
    };

    if (data.customer_note !== undefined) {
      updatedDetails.customer_note = data.customer_note || null;
    }

    if (Array.isArray(data.cart_item_ids)) {
      updatedDetails.cart_item_ids = data.cart_item_ids;
    }

    if (data.shipping_amount !== undefined) {
      updatedDetails.shipping_amount = Number(data.shipping_amount || 0);
    }

    if (data.tax_amount !== undefined) {
      updatedDetails.tax_amount = Number(data.tax_amount || 0);
    }

    cart.checkout_details = updatedDetails;
    await cart.save({ transaction });
  });

  const summary = await proceedToCheckout(userId, {
    cart_item_ids: data.cart_item_ids,
    coupon_code: data.coupon_code,
    shipping_amount: data.shipping_amount,
    tax_amount: data.tax_amount,
  });

  return {
    step: 'SCHEDULE_SAVED',
    ...summary,
  };
};

// ==========================================
// PROCEED TO CHECKOUT SUMMARY
// ==========================================

const proceedToCheckout = async (userId, data = {}) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw createHttpError('Customer not found', 404);
  }

  return sequelize.transaction(async (transaction) => {
    const { cart, cartItems: allCartItems } = await getActiveCartWithItems(
      userId,
      transaction
    );

    const checkoutDetails = cart.checkout_details || {};
    const selectedIds =
      Array.isArray(data.cart_item_ids) && data.cart_item_ids.length > 0
        ? data.cart_item_ids
        : Array.isArray(checkoutDetails.cart_item_ids) &&
            checkoutDetails.cart_item_ids.length > 0
          ? checkoutDetails.cart_item_ids
          : null;

    let cartItems = allCartItems;

    if (selectedIds) {
      const selectedSet = new Set(selectedIds);
      cartItems = cartItems.filter((item) => selectedSet.has(item.id));

      if (cartItems.length !== selectedIds.length) {
        throw createHttpError(
          'One or more selected cart items were not found in your cart',
          404
        );
      }
    }

    const rawCheckoutItems = [];

    for (const cartItem of cartItems) {
      const quantity = Number(cartItem.quantity);
      let name;
      let sku = null;
      let unitPrice;
      let compareAtPrice = null;
      let imageUrl = null;
      let details = {};

      if (cartItem.item_type === 'PRODUCT_BOX') {
        const box = await ProductBox.findByPk(cartItem.reference_id, {
          include: [
            { model: ProductBoxCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
            { model: ProductBoxCategory, as: 'subcategory_details', attributes: ['id', 'name', 'slug'] },
            { model: ProductBoxCategory, as: 'sub_subcategory', attributes: ['id', 'name', 'slug'] },
          ],
          transaction,
        });

        if (!box || box.status !== 'PUBLISHED') {
          throw new Error('A Product Box in your cart is no longer available');
        }

        const customizedBox = await findActiveCustomization(
          userId,
          box.id,
          transaction
        );

        let boxSnapshotExtras = {};
        if (customizedBox) {
          boxSnapshotExtras = buildCustomizedBoxSnapshot(box, customizedBox);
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

        unitPrice = customizedBox
          ? Number(customizedBox.total_price)
          : Number(box.price);
        compareAtPrice = box.compare_at_price != null ? Number(box.compare_at_price) : null;
        name = box.name;
        sku = box.sku || null;
        imageUrl = box.image_url || box.images?.[0]?.url || null;
        details = {
          product_box_id: box.id,
          slug: box.slug,
          city: box.city,
          category: box.category || null,
          subcategory: box.subcategory_details || null,
          sub_subcategory: box.sub_subcategory || null,
          subcategory_label: box.subcategory,
          images: box.images || [],
          ...boxSnapshotExtras,
        };
      } else if (cartItem.item_type === 'MIXZO_CUSTOM_BOX') {
        const customBox = await MixzoCustomBox.findOne({
          where: {
            id: cartItem.reference_id,
            user_id: userId,
            status: { [Op.in]: ['DRAFT', 'READY', 'ADDED_TO_CART'] },
          },
          transaction,
        });

        if (!customBox) {
          throw new Error('A MIXZO custom box in your cart is no longer available');
        }

        const [template, customBoxItems] = await Promise.all([
          customBox.template_id
            ? MixzoBoxTemplate.findByPk(customBox.template_id, {
                attributes: ['id', 'name', 'slug', 'base_price', 'pricing_mode'],
                transaction,
              })
            : Promise.resolve(null),
          MixzoCustomBoxItem.findAll({
            where: { custom_box_id: customBox.id },
            include: [
              {
                model: MixzoProduct,
                as: 'product',
                attributes: ['id', 'name', 'sku', 'is_active', 'stock_quantity'],
                include: [{ model: MixzoProductImage, as: 'images', attributes: ['id', 'image_url', 'is_primary'] }],
              },
            ],
            transaction,
          }),
        ]);

        for (const boxItem of customBoxItems) {
          const reqQty = Number(boxItem.quantity) * Number(customBox.quantity) * quantity;
          if (!boxItem.product || !boxItem.product.is_active) {
            throw new Error('A product in your custom box is unavailable');
          }
          if (boxItem.product.stock_quantity == null || Number(boxItem.product.stock_quantity) < reqQty) {
            throw new Error(`Insufficient stock for ${boxItem.product.name}`);
          }
        }

        unitPrice = Number(customBox.total);
        name = customBox.box_name || 'MIXZO Custom Box';
        imageUrl = customBoxItems[0]?.product?.images?.[0]?.image_url || null;
        details = {
          custom_box_id: customBox.id,
          template: template || null,
          box_quantity: customBox.quantity,
          message: customBox.message,
          items: customBoxItems.map((bi) => ({
            product_id: bi.product_id,
            name: bi.product?.name || null,
            sku: bi.product?.sku || null,
            quantity: Number(bi.quantity),
            unit_price: Number(bi.unit_price),
            line_total: Number(bi.line_total),
            images: bi.product?.images || [],
          })),
        };
      } else if (cartItem.item_type === 'BIXZO_PRODUCT') {
        const product = await Product.findByPk(cartItem.reference_id, {
          include: [{ model: ProductImage, as: 'images', attributes: ['id', 'image_url', 'is_primary'] }],
          transaction,
        });

        if (!product || product.status !== 'ACTIVE') {
          throw new Error('A BIXZO product in your cart is no longer available');
        }

        unitPrice = Number(product.sale_price ?? product.base_price);
        compareAtPrice = product.base_price != null ? Number(product.base_price) : null;
        name = product.name;
        sku = product.sku || null;
        imageUrl = product.images?.[0]?.image_url || null;
        details = {
          product_id: product.id,
          slug: product.slug,
          images: product.images || [],
        };
      } else if (cartItem.item_type === 'MIXZO_PRODUCT') {
        const product = await MixzoProduct.findByPk(cartItem.reference_id, {
          include: [{ model: MixzoProductImage, as: 'images', attributes: ['id', 'image_url', 'is_primary'] }],
          transaction,
        });

        if (!product || !product.is_active) {
          throw new Error('A MIXZO product in your cart is no longer available');
        }

        if (product.stock_quantity == null || Number(product.stock_quantity) < quantity) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        unitPrice = Number(product.sale_price);
        compareAtPrice = product.price != null ? Number(product.price) : null;
        name = product.name;
        sku = product.sku || null;
        imageUrl = product.images?.[0]?.image_url || null;
        details = {
          product_id: product.id,
          slug: product.slug,
          images: product.images || [],
        };
      } else {
        throw new Error('Unsupported cart item type');
      }

      const lineTotal = Number((unitPrice * quantity).toFixed(2));

      if (Number(cartItem.unit_price) !== unitPrice || Number(cartItem.line_total) !== lineTotal) {
        cartItem.unit_price = unitPrice;
        cartItem.line_total = lineTotal;
        await cartItem.save({ transaction });
      }

      rawCheckoutItems.push({
        cart_item_id: cartItem.id,
        item_type: cartItem.item_type,
        reference_id: cartItem.reference_id,
        name,
        sku,
        quantity,
        unit_price: unitPrice,
        compare_at_price: compareAtPrice,
        line_total: lineTotal,
        image_url: imageUrl,
        details,
      });
    }

    const subtotal = Number(
      rawCheckoutItems.reduce((sum, item) => sum + item.line_total, 0).toFixed(2)
    );

    // Apply requested coupon_code or validate existing cart coupon
    let coupon = null;
    let discountAmount = 0;
    const requestedCode =
      typeof data.coupon_code === 'string' && data.coupon_code.trim()
        ? couponService.normalizeCode(data.coupon_code)
        : null;

    if (requestedCode) {
      coupon = await Coupon.findOne({
        where: { code: requestedCode },
        transaction,
      });

      discountAmount = Number(
        await couponService.validateCoupon(coupon, userId, subtotal, transaction)
      );

      cart.coupon_id = coupon.id;
      await cart.save({ transaction });
    } else if (cart.coupon_id && subtotal > 0) {
      coupon = await Coupon.findByPk(cart.coupon_id, { transaction });

      try {
        discountAmount = Number(
          await couponService.validateCoupon(coupon, userId, subtotal, transaction)
        );
      } catch (err) {
        cart.coupon_id = null;
        await cart.save({ transaction });
        coupon = null;
        discountAmount = 0;
      }
    }

    discountAmount = Number(
      Math.max(0, Math.min(discountAmount, subtotal)).toFixed(2)
    );

    // Distribute coupon discount proportionally across items
    const items = distributeDiscountAcrossItems(
      rawCheckoutItems,
      subtotal,
      discountAmount
    );

    const totalAfterDiscount = Number((subtotal - discountAmount).toFixed(2));
    const resolvedShipping =
      data.shipping_amount !== undefined
        ? data.shipping_amount
        : checkoutDetails.shipping_amount || 0;
    const resolvedTax =
      data.tax_amount !== undefined
        ? data.tax_amount
        : checkoutDetails.tax_amount || 0;

    const shippingAmount = Number(Number(resolvedShipping).toFixed(2));
    const taxAmount = Number(Number(resolvedTax).toFixed(2));
    const totalAmount = Number(
      (totalAfterDiscount + shippingAmount + taxAmount).toFixed(2)
    );

    return {
      cart_id: cart.id,
      contact_details: checkoutDetails.contact_details || null,
      delivery_address: checkoutDetails.delivery_address || null,
      delivery_schedule: checkoutDetails.delivery_schedule || null,
      customer_note: checkoutDetails.customer_note || null,
      product_boxes: items.filter((i) => i.item_type === 'PRODUCT_BOX'),
      custom_boxes: items.filter((i) => i.item_type === 'MIXZO_CUSTOM_BOX'),
      products: items.filter((i) =>
        ['BIXZO_PRODUCT', 'MIXZO_PRODUCT'].includes(i.item_type)
      ),
      items,
      coupon: coupon
        ? {
            id: coupon.id,
            code: coupon.code,
            discount_type: coupon.discount_type,
            discount_value: Number(coupon.discount_value),
          }
        : null,
      pricing: {
        currency: 'INR',
        total_items: items.reduce((sum, i) => sum + i.quantity, 0),
        subtotal,
        discount_amount: discountAmount,
        total_after_discount: totalAfterDiscount,
        price_after_discount: totalAfterDiscount,
        shipping_amount: shippingAmount,
        tax_amount: taxAmount,
        total_amount: totalAmount,
      },
    };
  });
};

// ==========================================
// PLACE ORDER
// ==========================================

const placeOrder = async (userId, data) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw createHttpError('Customer not found', 404);
  }

  if (!['COD', 'ONLINE'].includes(data.payment_method)) {
    throw createHttpError('Invalid payment method', 400);
  }

  const createdOrder = await sequelize.transaction(async (transaction) => {
    const { cart, cartItems: allCartItems } = await getActiveCartWithItems(
      userId,
      transaction
    );

    const checkoutDetails = cart.checkout_details || {};
    const shippingAddress = buildShippingAddressSnapshot(
      data.shipping_address || {},
      checkoutDetails,
      user
    );

    if (!shippingAddress.name || !shippingAddress.mobile_number) {
      throw createHttpError(
        'Contact details (name and mobile number) are required before placing an order',
        400
      );
    }

    if (!shippingAddress.delivery_city || !shippingAddress.delivery_address) {
      throw createHttpError(
        'Delivery city and delivery address are required before placing an order',
        400
      );
    }

    const deliveryDate = formatDateOnly(
      data.delivery_date || shippingAddress.delivery_date
    );
    const deliveryTimeSlot =
      data.time_slot || shippingAddress.time_slot || null;

    if (deliveryDate) {
      shippingAddress.delivery_date = deliveryDate;
    }
    if (deliveryTimeSlot) {
      shippingAddress.time_slot = deliveryTimeSlot;
    }

    const billingAddress = data.billing_address
      ? buildShippingAddressSnapshot(data.billing_address, checkoutDetails, user)
      : shippingAddress;

    const selectedIds =
      Array.isArray(data.cart_item_ids) && data.cart_item_ids.length > 0
        ? data.cart_item_ids
        : Array.isArray(checkoutDetails.cart_item_ids) &&
            checkoutDetails.cart_item_ids.length > 0
          ? checkoutDetails.cart_item_ids
          : null;

    let cartItems = allCartItems;
    if (selectedIds) {
      const selectedSet = new Set(selectedIds);
      cartItems = cartItems.filter((item) => selectedSet.has(item.id));

      if (cartItems.length !== selectedIds.length) {
        throw createHttpError(
          'One or more selected cart items were not found in your cart',
          404
        );
      }
    }

    const orderItems = [];
    let subtotal = 0;

    // ==========================================
    // REVALIDATE CART PRODUCTS
    // ==========================================

    for (const cartItem of cartItems) {
      const quantity = Number(cartItem.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error('Invalid cart item quantity');
      }

      let name;
      let sku = null;
      let unitPrice;
      let snapshot = cartItem.item_snapshot || {};

      // ------------------------------------------
      // BIXZO PRODUCT
      // ------------------------------------------

      if (cartItem.item_type === 'BIXZO_PRODUCT') {
        const product = await Product.findByPk(
          cartItem.reference_id,
          {
            transaction,
            lock: transaction.LOCK.UPDATE,
          }
        );

        if (!product || product.status !== 'ACTIVE') {
          throw new Error('A BIXZO product is no longer available');
        }

        unitPrice = Number(
          product.sale_price ?? product.base_price
        );

        name = product.name;
        sku = product.sku || null;

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          throw new Error(`Invalid price for ${name}`);
        }

        // BIXZO stock must be handled by the Inventory module.
        // Product does not have stock_quantity in your supplied model.

        snapshot = {
          ...snapshot,
          name,
          sku,
          product_id: product.id,
          unit_price: unitPrice,
        };
      }

      // ------------------------------------------
      // PRODUCT BOX
      // ------------------------------------------

      else if (cartItem.item_type === 'PRODUCT_BOX') {
        const box = await ProductBox.findByPk(
          cartItem.reference_id,
          {
            transaction,
            lock: transaction.LOCK.UPDATE,
          }
        );

        if (!box || box.status !== 'PUBLISHED') {
          throw new Error('A Product Box is no longer available');
        }

        const customizedBox = await findActiveCustomization(
          userId,
          box.id,
          transaction,
          { lock: true }
        );

        unitPrice = customizedBox
          ? Number(customizedBox.total_price)
          : Number(box.price);
        name = box.name;
        sku = box.sku || null;

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          throw new Error(`Invalid price for ${name}`);
        }

        let boxSnapshotExtras = {};
        if (customizedBox) {
          customizedBox.status = 'ORDERED';
          await customizedBox.save({ transaction });
          boxSnapshotExtras = buildCustomizedBoxSnapshot(box, customizedBox);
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

        snapshot = {
          ...snapshot,
          name,
          sku,
          product_box_id: box.id,
          image_url: box.image_url || box.images?.[0]?.url || null,
          unit_price: unitPrice,
          ...boxSnapshotExtras,
        };
      }

      // ------------------------------------------
      // MIXZO PRODUCT
      // ------------------------------------------

      else if (cartItem.item_type === 'MIXZO_PRODUCT') {
        const product = await MixzoProduct.findByPk(
          cartItem.reference_id,
          {
            transaction,
            lock: transaction.LOCK.UPDATE,
          }
        );

        if (!product || !product.is_active) {
          throw new Error('A MIXZO product is no longer available');
        }

        unitPrice = Number(product.sale_price);
        name = product.name;
        sku = product.sku || null;

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          throw new Error(`Invalid price for ${name}`);
        }

        if (
          product.stock_quantity == null ||
          Number(product.stock_quantity) < quantity
        ) {
          throw new Error(`Insufficient stock for ${name}`);
        }

        product.stock_quantity =
          Number(product.stock_quantity) - quantity;

        product.sold_count =
          Number(product.sold_count || 0) + quantity;

        await product.save({ transaction });

        snapshot = {
          ...snapshot,
          name,
          sku,
          product_id: product.id,
          unit_price: unitPrice,
        };
      }

      // ------------------------------------------
      // MIXZO CUSTOM BOX
      // ------------------------------------------

      else if (cartItem.item_type === 'MIXZO_CUSTOM_BOX') {
        const customBox = await MixzoCustomBox.findOne({
          where: {
            id: cartItem.reference_id,
            user_id: userId,
            status: { [Op.in]: ['DRAFT', 'READY', 'ADDED_TO_CART'] },
          },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!customBox) {
          throw new Error(
            'A MIXZO custom box is no longer available'
          );
        }

        const customBoxItems = await MixzoCustomBoxItem.findAll({
          where: { custom_box_id: customBox.id },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        unitPrice = Number(customBox.total);
        name = customBox.box_name || 'MIXZO Custom Box';

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          throw new Error('Invalid MIXZO custom box price');
        }

        for (const boxItem of customBoxItems) {
          const product = await MixzoProduct.findByPk(
            boxItem.product_id,
            {
              transaction,
              lock: transaction.LOCK.UPDATE,
            }
          );

          const requiredQuantity =
            Number(boxItem.quantity) *
            Number(customBox.quantity) *
            quantity;

          if (!product || !product.is_active) {
            throw new Error(
              'A product in your custom box is unavailable'
            );
          }

          if (
            product.stock_quantity == null ||
            Number(product.stock_quantity) < requiredQuantity
          ) {
            throw new Error(
              `Insufficient stock for ${product.name}`
            );
          }

          product.stock_quantity =
            Number(product.stock_quantity) - requiredQuantity;

          product.sold_count =
            Number(product.sold_count || 0) + requiredQuantity;

          await product.save({ transaction });
        }

        customBox.status = 'ORDERED';
        await customBox.save({ transaction });

        snapshot = {
          ...snapshot,
          name,
          custom_box_id: customBox.id,
          template_id: customBox.template_id,
          box_quantity: customBox.quantity,
          message: customBox.message,
          items: customBoxItems.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            line_total: item.line_total,
          })),
        };
      } else {
        throw new Error('Unsupported cart item type');
      }

      // ==========================================
      // CALCULATE ORDER ITEM TOTAL
      // ==========================================

      const lineTotal = Number(
        (unitPrice * quantity).toFixed(2)
      );

      subtotal += lineTotal;

      orderItems.push({
        item_type: cartItem.item_type,
        reference_id: cartItem.reference_id,
        product_name: name,
        sku,
        quantity,
        unit_price: unitPrice,
        line_total: lineTotal,
        item_snapshot: snapshot,
      });
    }

    subtotal = Number(subtotal.toFixed(2));

    // ==========================================
    // COUPON VALIDATION
    // ==========================================

    let coupon = null;
    let discountAmount = 0;

    const requestedCode =
      typeof data.coupon_code === 'string' && data.coupon_code.trim()
        ? couponService.normalizeCode(data.coupon_code)
        : null;

    if (requestedCode) {
      coupon = await Coupon.findOne({
        where: { code: requestedCode },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!coupon) {
        throw createHttpError('Invalid coupon code', 400);
      }

      discountAmount = Number(
        await couponService.validateCoupon(
          coupon,
          userId,
          subtotal,
          transaction
        )
      );

      discountAmount = Number(
        Math.max(0, Math.min(discountAmount, subtotal)).toFixed(2)
      );
    } else if (cart.coupon_id) {
      coupon = await Coupon.findByPk(cart.coupon_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!coupon) {
        throw new Error(
          'Applied coupon no longer exists. Please apply another coupon.'
        );
      }

      // This must validate active status, dates, minimum order,
      // global usage limit and per-user usage limit.
      discountAmount = Number(
        await couponService.validateCoupon(
          coupon,
          userId,
          subtotal,
          transaction
        )
      );

      if (
        !Number.isFinite(discountAmount) ||
        discountAmount < 0 ||
        discountAmount > subtotal
      ) {
        throw new Error('Invalid coupon discount amount');
      }

      discountAmount = Number(discountAmount.toFixed(2));
    }

    // Never trust data.discount_amount from the frontend.

    // ==========================================
    // SHIPPING AND TAX
    // ==========================================

    // Retained from your existing implementation.
    // Replace these with server-side calculations before production.

    const shippingAmount = Number(
      data.shipping_amount !== undefined
        ? data.shipping_amount
        : checkoutDetails.shipping_amount || 0
    );
    const taxAmount = Number(
      data.tax_amount !== undefined
        ? data.tax_amount
        : checkoutDetails.tax_amount || 0
    );

    if (
      ![shippingAmount, taxAmount].every(
        (amount) => Number.isFinite(amount) && amount >= 0
      )
    ) {
      throw new Error('Invalid shipping or tax amount');
    }

    const totalAmount = Number(
      (
        subtotal -
        discountAmount +
        shippingAmount +
        taxAmount
      ).toFixed(2)
    );

    // ==========================================
    // CREATE ORDER
    // ==========================================

    const order = await Order.create(
      {
        order_number: generateOrderNumber(),
        user_id: userId,

        status:
          data.payment_method === 'COD'
            ? 'CONFIRMED'
            : 'PENDING',

        payment_method: data.payment_method,
        payment_status: 'PENDING',

        subtotal,
        discount_amount: discountAmount,
        shipping_amount: shippingAmount,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        currency: 'INR',

        coupon_id: coupon ? coupon.id : null,
        coupon_code: coupon ? coupon.code : null,

        shipping_address: shippingAddress,
        billing_address: billingAddress,

        customer_note:
          data.customer_note !== undefined
            ? data.customer_note || null
            : checkoutDetails.customer_note || null,
        delivery_date: deliveryDate,
        delivery_time_slot: deliveryTimeSlot,
        placed_at: new Date(),
      },
      { transaction }
    );

    // ==========================================
    // CREATE ORDER ITEMS
    // ==========================================

    await OrderItem.bulkCreate(
      orderItems.map((item) => ({
        ...item,
        order_id: order.id,
      })),
      { transaction }
    );

    // ==========================================
    // RECORD COUPON USAGE
    // ==========================================

    if (coupon) {
      await CouponUsage.create(
        {
          coupon_id: coupon.id,
          user_id: userId,
          order_id: order.id,
          discount_amount: discountAmount,
        },
        { transaction }
      );

      coupon.used_count =
        Number(coupon.used_count || 0) + 1;

      await coupon.save({ transaction });
    }

    // ==========================================
    // CONVERT CART
    // ==========================================

    if (selectedIds) {
      await CartItem.destroy({
        where: {
          cart_id: cart.id,
          id: { [Op.in]: selectedIds },
        },
        transaction,
      });

      const remainingCount = await CartItem.count({
        where: { cart_id: cart.id },
        transaction,
      });

      if (remainingCount === 0) {
        cart.status = 'CONVERTED';
      }
    } else {
      await CartItem.destroy({
        where: {
          cart_id: cart.id,
        },
        transaction,
      });

      cart.status = 'CONVERTED';
    }

    cart.coupon_id = null;
    cart.checkout_details = {};

    await cart.save({ transaction });

    return order;
  });

  // ==========================================
  // ONLINE PAYMENT SESSION
  // ==========================================

  let paymentSession = null;

  if (data.payment_method === 'ONLINE') {
    const paymentResult = await paymentService.createMockPayment(
      createdOrder.id,
      userId
    );

    paymentSession = paymentResult.checkout;
  }

  // ==========================================
  // COD INVOICE
  // ==========================================

  let invoiceResult = {
    invoice: null,
    invoice_email_sent: false,
    invoice_error: null,
  };

  if (data.payment_method === 'COD') {
    invoiceResult = await processInvoiceAndEmail(
      createdOrder,
      user
    );
  }

  // ==========================================
  // FETCH FINAL ORDER
  // ==========================================

  const finalOrder = await Order.findByPk(createdOrder.id, {
    include: [
      {
        model: OrderItem,
        as: 'items',
      },
      {
        model: Invoice,
        as: 'invoice',
      },
      {
        model: Payment,
        as: 'payments',
      },
    ],
  });

  await enrichOrdersWithProductBoxDetails(finalOrder);

  return {
    order: finalOrder,
    ...buildOrderResponsePayload(finalOrder),
    payment_session: paymentSession,
    invoice: invoiceResult.invoice,
    invoice_email_sent: invoiceResult.invoice_email_sent,
    invoice_error: invoiceResult.invoice_error,
  };
};

// ==========================================
// STEP 4: PAY & COMPLETE CHECKOUT
// ==========================================

const checkoutPay = async (userId, data = {}) => {
  const result = await placeOrder(userId, {
    payment_method: data.payment_method || 'ONLINE',
    cart_item_ids: data.cart_item_ids,
    coupon_code: data.coupon_code,
    shipping_amount: data.shipping_amount,
    tax_amount: data.tax_amount,
    shipping_address: data.shipping_address,
    billing_address: data.billing_address,
    delivery_date: data.delivery_date,
    time_slot: data.time_slot,
    customer_note: data.customer_note,
  });

  if (
    (data.payment_method || 'ONLINE') === 'ONLINE' &&
    data.simulate_result &&
    result.payment_session?.transaction_id
  ) {
    const simulated = await paymentService.simulatePayment(
      result.payment_session.transaction_id,
      userId,
      data.simulate_result
    );

    return {
      ...simulated,
      payment_session: result.payment_session,
    };
  }

  return result;
};

const getOrderIncludes = (includeCustomer = false) => {
  const includes = [
    {
      model: OrderItem,
      as: 'items',
    },
    {
      model: Invoice,
      as: 'invoice',
    },
    {
      model: Payment,
      as: 'payments',
    },
  ];

  if (includeCustomer) {
    includes.push({
      model: User,
      as: 'customer',
      attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
    });
  }

  return includes;
};

// ==========================================
// GET CUSTOMER ORDERS
// ==========================================

const getMyOrders = async (userId, page = 1, limit = 10, filters = {}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);

  const pageSize = Math.min(
    Math.max(Number(limit) || 10, 1),
    100
  );

  const where = {
    user_id: userId,
  };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.payment_status) {
    where.payment_status = filters.payment_status;
  }

  const result = await Order.findAndCountAll({
    where,
    include: getOrderIncludes(),
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    distinct: true,
    order: [['created_at', 'DESC']],
  });

  await enrichOrdersWithProductBoxDetails(result.rows);

  return {
    total: result.count,
    page: pageNumber,
    limit: pageSize,
    totalPages: Math.ceil(result.count / pageSize),
    orders: result.rows.map((order) => ({
      ...order.toJSON(),
      ...buildOrderResponsePayload(order),
    })),
  };
};

// ==========================================
// GET ORDERS LIST (CUSTOMER OR ADMIN)
// ==========================================

const getAllOrders = async (query = {}, currentUser = null) => {
  const {
    page = 1,
    limit = 10,
    status,
    payment_status,
    user_id,
    search,
  } = query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100);

  const where = {};
  const isCustomer = !currentUser || currentUser.account_type === 'CUSTOMER';

  if (isCustomer) {
    where.user_id = currentUser?.id;
  } else if (user_id) {
    where.user_id = user_id;
  }

  if (status) {
    where.status = status;
  }

  if (payment_status) {
    where.payment_status = payment_status;
  }

  if (search && search.trim()) {
    where.order_number = { [Op.iLike]: `%${search.trim()}%` };
  }

  const result = await Order.findAndCountAll({
    where,
    include: getOrderIncludes(!isCustomer),
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    distinct: true,
    order: [['created_at', 'DESC']],
  });

  await enrichOrdersWithProductBoxDetails(result.rows);

  return {
    total: result.count,
    page: pageNumber,
    limit: pageSize,
    totalPages: Math.ceil(result.count / pageSize),
    orders: result.rows.map((order) => ({
      ...order.toJSON(),
      ...buildOrderResponsePayload(order),
    })),
  };
};

// ==========================================
// GET ORDER BY ID
// ==========================================

const getOrderById = async (userOrId, orderId) => {
  const isUserObject = userOrId && typeof userOrId === 'object';
  const currentUser = isUserObject ? userOrId : null;
  const userId = isUserObject ? userOrId.id : userOrId;
  const isCustomer = !currentUser || currentUser.account_type === 'CUSTOMER';

  const where = { id: orderId };
  if (isCustomer) {
    where.user_id = userId;
  }

  const order = await Order.findOne({
    where,
    include: getOrderIncludes(!isCustomer),
  });

  if (!order) {
    throw createHttpError('Order not found', 404);
  }

  await enrichOrdersWithProductBoxDetails(order);

  return {
    ...order.toJSON(),
    ...buildOrderResponsePayload(order),
  };
};

// ==========================================
// UPDATE ORDER STATUS (ADMIN)
// ==========================================

/**
 * Update an order's fulfillment status and keep cancelled_at in sync.
 */
const updateOrderStatus = async (orderId, status) => {
  await sequelize.transaction(async (transaction) => {
    const order = await Order.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!order) {
      throw createHttpError('Order not found', 404);
    }

    order.status = status;

    if (status === 'CANCELLED') {
      order.cancelled_at = order.cancelled_at || new Date();
    } else if (order.cancelled_at) {
      order.cancelled_at = null;
    }

    await order.save({ transaction });
  });

  const updatedOrder = await Order.findByPk(orderId, {
    include: getOrderIncludes(true),
  });

  await enrichOrdersWithProductBoxDetails(updatedOrder);

  return {
    ...updatedOrder.toJSON(),
    ...buildOrderResponsePayload(updatedOrder),
  };
};

// ==========================================
// CANCEL ORDER
// ==========================================

const cancelOrder = async (userId, orderId) => {
  return sequelize.transaction(async (transaction) => {
    const order = await Order.findOne({
      where: {
        id: orderId,
        user_id: userId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
      throw new Error('This order can no longer be cancelled');
    }

    // Inventory restocking is not implemented here.
    // Connect your inventory service before enabling cancellation
    // for orders whose stock has already been deducted.

    order.status = 'CANCELLED';
    order.cancelled_at = new Date();

    await order.save({ transaction });

    return order;
  });
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  saveCheckoutContact,
  saveCheckoutAddress,
  saveCheckoutSchedule,
  checkoutPay,
  proceedToCheckout,
  placeOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
