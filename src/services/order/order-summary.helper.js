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

const buildOrderResponsePayload = (orderInstance) => {
  const order = typeof orderInstance.toJSON === 'function'
    ? orderInstance.toJSON()
    : orderInstance;

  const shipping = order.shipping_address || {};
  const rawItems = (order.items || []).map((item) => ({
    id: item.id,
    item_type: item.item_type,
    reference_id: item.reference_id,
    product_name: item.product_name,
    sku: item.sku || null,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    line_total: Number(item.line_total),
    item_snapshot: item.item_snapshot || {},
  }));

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
  buildOrderResponsePayload,
};
