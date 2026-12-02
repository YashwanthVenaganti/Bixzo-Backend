const { Op } = require('sequelize');
const {
  Product,
  ProductImage,
  ProductBox,
  ProductBoxItem,
  CustomizedProductBoxItem,
} = require('../../models');

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const formatDateOnly = (value) => {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return value.trim();
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
};

const normalizeContactDetails = (raw = {}) => {
  const name = raw.name ? String(raw.name).trim() : null;
  const mobileNumber = raw.mobile_number || raw.phone
    ? String(raw.mobile_number || raw.phone).trim()
    : null;
  const email = raw.email ? String(raw.email).trim() : null;

  return {
    name,
    mobile_number: mobileNumber,
    email,
  };
};

const normalizeDeliveryAddress = (raw = {}) => {
  const deliveryCity = raw.delivery_city || raw.city
    ? String(raw.delivery_city || raw.city).trim()
    : null;
  const deliveryAddress = raw.delivery_address || raw.address_line1
    ? String(raw.delivery_address || raw.address_line1).trim()
    : null;
  const apartment = raw.apartment ?? raw.address_line2 ?? '';
  const landmark = raw.landmark ?? '';
  const state = raw.state ?? '';
  const postalCode = raw.postal_code ?? '';
  const country = raw.country || 'India';

  return {
    delivery_city: deliveryCity,
    delivery_address: deliveryAddress,
    apartment: apartment ? String(apartment).trim() : '',
    landmark: landmark ? String(landmark).trim() : '',
    state: state ? String(state).trim() : '',
    postal_code: postalCode ? String(postalCode).trim() : '',
    country: String(country).trim() || 'India',
  };
};

const buildShippingAddressSnapshot = (rawShipping = {}, checkoutDetails = {}, fallbackUser = null) => {
  const contact = checkoutDetails.contact_details || {};
  const address = checkoutDetails.delivery_address || {};
  const schedule = checkoutDetails.delivery_schedule || {};

  const name =
    rawShipping.name ||
    contact.name ||
    [fallbackUser?.first_name, fallbackUser?.last_name].filter(Boolean).join(' ').trim() ||
    null;

  const mobileNumber =
    rawShipping.mobile_number ||
    rawShipping.phone ||
    contact.mobile_number ||
    fallbackUser?.phone ||
    null;

  const email =
    rawShipping.email ||
    contact.email ||
    fallbackUser?.email ||
    null;

  const deliveryCity =
    rawShipping.delivery_city ||
    rawShipping.city ||
    address.delivery_city ||
    null;

  const deliveryAddress =
    rawShipping.delivery_address ||
    rawShipping.address_line1 ||
    address.delivery_address ||
    null;

  const apartment =
    rawShipping.apartment ??
    rawShipping.address_line2 ??
    address.apartment ??
    '';

  const landmark =
    rawShipping.landmark ??
    address.landmark ??
    '';

  const state =
    rawShipping.state ??
    address.state ??
    '';

  const postalCode =
    rawShipping.postal_code ??
    address.postal_code ??
    '';

  const country =
    rawShipping.country ||
    address.country ||
    'India';

  const deliveryDate = formatDateOnly(
    rawShipping.delivery_date || schedule.delivery_date
  );

  const timeSlot =
    rawShipping.time_slot ||
    schedule.time_slot ||
    null;

  return {
    name,
    phone: mobileNumber,
    mobile_number: mobileNumber,
    email,
    city: deliveryCity,
    delivery_city: deliveryCity,
    address_line1: deliveryAddress,
    delivery_address: deliveryAddress,
    address_line2: apartment,
    apartment,
    landmark,
    state,
    postal_code: postalCode,
    country,
    delivery_date: deliveryDate,
    time_slot: timeSlot,
  };
};

const distributeDiscountAcrossItems = (rawItems, subtotal, discountAmount) => {
  let remainingDiscount = Number(discountAmount || 0);

  return rawItems.map((item, index) => {
    const lineTotal = Number(item.line_total || 0);
    const quantity = Number(item.quantity || 0);
    let itemDiscount = 0;

    if (subtotal > 0 && discountAmount > 0) {
      itemDiscount =
        index === rawItems.length - 1
          ? remainingDiscount
          : Number(((lineTotal / subtotal) * discountAmount).toFixed(2));
    }

    itemDiscount = Math.max(0, Math.min(itemDiscount, lineTotal));
    remainingDiscount = Number((remainingDiscount - itemDiscount).toFixed(2));

    const discountedLineTotal = Number((lineTotal - itemDiscount).toFixed(2));
    const discountedUnitPrice =
      quantity > 0 ? Number((discountedLineTotal / quantity).toFixed(2)) : 0;

    return {
      ...item,
      discount_amount: itemDiscount,
      discounted_unit_price: discountedUnitPrice,
      discounted_line_total: discountedLineTotal,
      price_after_discount: discountedLineTotal,
    };
  });
};

const formatBoxProductItem = (item, productOverride = null) => {
  const product =
    productOverride ||
    (typeof item.get === 'function' ? item.get('product') : item.product) ||
    {};

  const images =
    (typeof product.get === 'function' ? product.get('images') : product.images) ||
    [];
  const primaryImage =
    images.find((img) => img.is_primary)?.image_url ||
    images[0]?.image_url ||
    item.image_url ||
    null;

  const rawUnitPrice =
    item.unit_price ??
    product.sale_price ??
    product.base_price ??
    0;
  const parsedUnitPrice = Number(rawUnitPrice);
  const unitPrice = Number.isFinite(parsedUnitPrice)
    ? Number(parsedUnitPrice.toFixed(2))
    : 0;

  const quantity = Number(item.quantity || 0);
  const rawLineTotal = item.line_total ?? unitPrice * quantity;
  const parsedLineTotal = Number(rawLineTotal);
  const lineTotal = Number.isFinite(parsedLineTotal)
    ? Number(parsedLineTotal.toFixed(2))
    : Number((unitPrice * quantity).toFixed(2));

  return {
    product_id: item.product_id,
    name: product.name || item.name || null,
    slug: product.slug || item.slug || null,
    sku: product.sku || item.sku || null,
    image_url: primaryImage,
    quantity,
    original_quantity: Number(item.original_quantity ?? quantity),
    unit_price: unitPrice,
    line_total: lineTotal,
    is_extra: Boolean(item.is_extra),
  };
};

const buildStandardBoxSnapshot = (box, boxItems = []) => ({
  slug: box?.slug || null,
  city: box?.city || null,
  is_customized: false,
  items: (boxItems || []).map((item) => formatBoxProductItem(item)),
});

const getProductInclude = () => ({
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
});

const loadProductBoxItemsByBoxIds = async (boxIds = [], transaction = null) => {
  const uniqueBoxIds = [...new Set((boxIds || []).filter(Boolean))];
  const map = new Map();

  if (uniqueBoxIds.length === 0) {
    return map;
  }

  const rows = await ProductBoxItem.findAll({
    where: {
      product_box_id: { [Op.in]: uniqueBoxIds },
    },
    order: [
      ['sort_order', 'ASC'],
      ['created_at', 'ASC'],
    ],
    include: [getProductInclude()],
    ...(transaction ? { transaction } : {}),
  });

  for (const row of rows) {
    if (!map.has(row.product_box_id)) {
      map.set(row.product_box_id, []);
    }
    map.get(row.product_box_id).push(row);
  }

  return map;
};

const setItemField = (item, key, value) => {
  if (typeof item.setDataValue === 'function') {
    item.setDataValue(key, value);
  }
  item[key] = value;
};

const enrichOrdersWithProductBoxDetails = async (orderOrOrders) => {
  const orders = Array.isArray(orderOrOrders)
    ? orderOrOrders.filter(Boolean)
    : orderOrOrders
      ? [orderOrOrders]
      : [];

  if (orders.length === 0) {
    return orderOrOrders;
  }

  const productBoxItems = [];
  for (const order of orders) {
    const items =
      (typeof order.get === 'function' ? order.get('items') : order.items) || [];
    for (const item of items) {
      if (item.item_type === 'PRODUCT_BOX') {
        productBoxItems.push(item);
      }
    }
  }

  if (productBoxItems.length === 0) {
    return orderOrOrders;
  }

  const boxIds = new Set();
  const missingStandardBoxIds = new Set();
  const missingCustomizedBoxIds = new Set();
  const productIdsNeedingMeta = new Set();

  for (const item of productBoxItems) {
    const snapshot = item.item_snapshot || {};
    const boxId = snapshot.product_box_id || item.reference_id;
    if (boxId) {
      boxIds.add(boxId);
    }

    const existingItems = Array.isArray(snapshot.items) ? snapshot.items : [];
    if (existingItems.length === 0) {
      if (snapshot.customized_product_box_id) {
        missingCustomizedBoxIds.add(snapshot.customized_product_box_id);
      } else if (boxId) {
        missingStandardBoxIds.add(boxId);
      }
    } else {
      for (const prod of existingItems) {
        if (prod?.product_id && (!prod.image_url || !prod.slug)) {
          productIdsNeedingMeta.add(prod.product_id);
        }
      }
    }
  }

  const [boxes, standardItemsMap, customizedRows, metaProducts] = await Promise.all([
    boxIds.size > 0
      ? ProductBox.findAll({
          where: { id: { [Op.in]: [...boxIds] } },
          attributes: [
            'id',
            'name',
            'slug',
            'sku',
            'price',
            'compare_at_price',
            'image_url',
            'images',
            'city',
            'status',
          ],
        })
      : [],
    loadProductBoxItemsByBoxIds([...missingStandardBoxIds]),
    missingCustomizedBoxIds.size > 0
      ? CustomizedProductBoxItem.findAll({
          where: {
            customized_product_box_id: { [Op.in]: [...missingCustomizedBoxIds] },
          },
          order: [
            ['sort_order', 'ASC'],
            ['created_at', 'ASC'],
          ],
          include: [getProductInclude()],
        })
      : [],
    productIdsNeedingMeta.size > 0
      ? Product.findAll({
          where: { id: { [Op.in]: [...productIdsNeedingMeta] } },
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
        })
      : [],
  ]);

  const boxMap = new Map(boxes.map((b) => [b.id, b.toJSON()]));
  const customizedItemsMap = new Map();
  for (const row of customizedRows) {
    if (!customizedItemsMap.has(row.customized_product_box_id)) {
      customizedItemsMap.set(row.customized_product_box_id, []);
    }
    customizedItemsMap.get(row.customized_product_box_id).push(row);
  }
  const productMetaMap = new Map(metaProducts.map((p) => [p.id, p]));

  for (const item of productBoxItems) {
    const snapshot = item.item_snapshot || {};
    const boxId = snapshot.product_box_id || item.reference_id;
    const box = boxMap.get(boxId) || null;
    const isCustomized = Boolean(
      snapshot.is_customized || snapshot.customized_product_box_id
    );

    let resolvedProducts = [];
    if (Array.isArray(snapshot.items) && snapshot.items.length > 0) {
      resolvedProducts = snapshot.items.map((prod) =>
        formatBoxProductItem(prod, productMetaMap.get(prod.product_id) || null)
      );
    } else if (
      snapshot.customized_product_box_id &&
      customizedItemsMap.has(snapshot.customized_product_box_id)
    ) {
      resolvedProducts = customizedItemsMap
        .get(snapshot.customized_product_box_id)
        .map((row) => formatBoxProductItem(row));
    } else if (standardItemsMap.has(boxId)) {
      resolvedProducts = standardItemsMap
        .get(boxId)
        .map((row) => formatBoxProductItem(row));
    }

    const boxImageUrl =
      snapshot.image_url ||
      box?.image_url ||
      box?.images?.[0]?.url ||
      null;

    const updatedSnapshot = {
      ...snapshot,
      product_box_id: boxId,
      name: snapshot.name || item.product_name || box?.name || null,
      slug: snapshot.slug || box?.slug || null,
      sku: snapshot.sku || item.sku || box?.sku || null,
      image_url: boxImageUrl,
      city: snapshot.city ?? box?.city ?? null,
      is_customized: isCustomized,
      items: resolvedProducts,
    };

    const productBoxPayload = {
      id: boxId,
      name: box?.name || updatedSnapshot.name,
      slug: box?.slug || updatedSnapshot.slug,
      sku: box?.sku || updatedSnapshot.sku,
      price: box?.price != null ? Number(box.price) : Number(item.unit_price),
      compare_at_price:
        box?.compare_at_price != null ? Number(box.compare_at_price) : null,
      image_url: boxImageUrl,
      images: box?.images || snapshot.images || [],
      city: box?.city ?? updatedSnapshot.city,
      is_customized: isCustomized,
      customized_product_box_id: snapshot.customized_product_box_id || null,
      products: resolvedProducts,
    };

    setItemField(item, 'item_snapshot', updatedSnapshot);
    setItemField(item, 'is_customized', isCustomized);
    setItemField(
      item,
      'customized_product_box_id',
      snapshot.customized_product_box_id || null
    );
    setItemField(item, 'products', resolvedProducts);
    setItemField(item, 'product_box', productBoxPayload);
  }

  return orderOrOrders;
};

const buildOrderResponsePayload = (orderInstance) => {
  const order = typeof orderInstance.toJSON === 'function'
    ? orderInstance.toJSON()
    : orderInstance;

  const shipping = order.shipping_address || {};
  const rawItems = (order.items || []).map((item) => {
    const snapshot = item.item_snapshot || {};
    const boxProducts =
      item.products ||
      item.product_box?.products ||
      (Array.isArray(snapshot.items) ? snapshot.items : null);

    const mapped = {
      id: item.id,
      item_type: item.item_type,
      reference_id: item.reference_id,
      product_name: item.product_name,
      sku: item.sku || null,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      line_total: Number(item.line_total),
      item_snapshot: snapshot,
    };

    if (item.item_type === 'PRODUCT_BOX') {
      mapped.is_customized = Boolean(
        item.is_customized ??
          snapshot.is_customized ??
          snapshot.customized_product_box_id
      );
      mapped.customized_product_box_id =
        item.customized_product_box_id ||
        snapshot.customized_product_box_id ||
        null;
      mapped.products = boxProducts || [];
      mapped.product_box = item.product_box || {
        id: snapshot.product_box_id || item.reference_id,
        name: snapshot.name || item.product_name,
        slug: snapshot.slug || null,
        sku: snapshot.sku || item.sku || null,
        image_url: snapshot.image_url || null,
        is_customized: mapped.is_customized,
        customized_product_box_id: mapped.customized_product_box_id,
        products: mapped.products,
      };
    } else if (item.item_type === 'MIXZO_CUSTOM_BOX') {
      mapped.products = boxProducts || [];
    }

    return mapped;
  });

  const subtotal = Number(Number(order.subtotal || 0).toFixed(2));
  const discountAmount = Number(Number(order.discount_amount || 0).toFixed(2));
  const shippingAmount = Number(Number(order.shipping_amount || 0).toFixed(2));
  const taxAmount = Number(Number(order.tax_amount || 0).toFixed(2));
  const totalAmount = Number(Number(order.total_amount || 0).toFixed(2));
  const totalAfterDiscount = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  const discountedItems = distributeDiscountAcrossItems(
    rawItems,
    subtotal,
    discountAmount
  );

  const deliveryDate = formatDateOnly(
    order.delivery_date || shipping.delivery_date
  );
  const timeSlot = order.delivery_time_slot || shipping.time_slot || null;

  return {
    order_details: {
      order_id: order.id,
      order_number: order.order_number,
      status: order.status,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      placed_at: order.placed_at,
      contact_details: {
        name: shipping.name || null,
        mobile_number: shipping.mobile_number || shipping.phone || null,
        email: shipping.email || null,
      },
      delivery_address: {
        delivery_city: shipping.delivery_city || shipping.city || null,
        delivery_address: shipping.delivery_address || shipping.address_line1 || null,
        apartment: shipping.apartment ?? shipping.address_line2 ?? null,
        landmark: shipping.landmark ?? null,
        state: shipping.state ?? null,
        postal_code: shipping.postal_code ?? null,
        country: shipping.country || 'India',
      },
      delivery_schedule: {
        delivery_date: deliveryDate,
        time_slot: timeSlot,
      },
      customer_note: order.customer_note || null,
    },
    order_summary: {
      currency: order.currency || 'INR',
      total_items: discountedItems.reduce((sum, i) => sum + i.quantity, 0),
      items: discountedItems,
      coupon_code: order.coupon_code || null,
      subtotal,
      discount_amount: discountAmount,
      total_after_discount: totalAfterDiscount,
      price_after_discount: totalAfterDiscount,
      shipping_amount: shippingAmount,
      tax_amount: taxAmount,
      total_amount: totalAmount,
    },
    invoice_download_url: `/api/v1/orders/${order.id}/invoice/download`,
  };
};

module.exports = {
  createHttpError,
  formatDateOnly,
  normalizeContactDetails,
  normalizeDeliveryAddress,
  buildShippingAddressSnapshot,
  distributeDiscountAcrossItems,
  formatBoxProductItem,
  buildStandardBoxSnapshot,
  loadProductBoxItemsByBoxIds,
  enrichOrdersWithProductBoxDetails,
  buildOrderResponsePayload,
};
