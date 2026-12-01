
'use strict';

const { sequelize } = require('../../models');
const { QueryTypes } = require('sequelize');

const getCustomerList = async (filters = {}) => {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(filters.limit) || 20, 1),
    100
  );
  const offset = (page - 1) * limit;

  const search = filters.search
    ? `%${filters.search.trim()}%`
    : null;

  const customers = await sequelize.query(
    `
      SELECT
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.status,
        u.created_at,

        COUNT(o.id)::INTEGER AS total_orders,

        COUNT(o.id) FILTER (
          WHERE o.payment_status = 'PAID'
        )::INTEGER AS paid_orders,

        COALESCE(
          SUM(o.total_amount) FILTER (
            WHERE o.payment_status = 'PAID'
          ), 0
        ) AS total_spent,

        MAX(o.placed_at) AS last_order_date

      FROM users u

      LEFT JOIN orders o ON o.user_id = u.id

      WHERE u.account_type = 'CUSTOMER'
        AND (
          :search IS NULL
          OR u.first_name ILIKE :search
          OR u.last_name ILIKE :search
          OR u.email ILIKE :search
          OR u.phone ILIKE :search
        )

      GROUP BY u.id

      ORDER BY u.created_at DESC

      LIMIT :limit OFFSET :offset
    `,
    {
      replacements: { search, limit, offset },
      type: QueryTypes.SELECT,
    }
  );

  const [countResult] = await sequelize.query(
    `
      SELECT COUNT(*)::INTEGER AS total
      FROM users u
      WHERE u.account_type = 'CUSTOMER'
        AND (
          :search IS NULL
          OR u.first_name ILIKE :search
          OR u.last_name ILIKE :search
          OR u.email ILIKE :search
          OR u.phone ILIKE :search
        )
    `,
    {
      replacements: { search },
      type: QueryTypes.SELECT,
    }
  );

  return {
    customers,
    pagination: {
      total: countResult.total,
      page,
      limit,
      totalPages: Math.ceil(countResult.total / limit),
    },
  };
};

const getCustomerDetails = async (customerId) => {
  const [customer] = await sequelize.query(
    `
      SELECT
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.status,
        u.created_at,

        COUNT(o.id)::INTEGER AS total_orders,

        COUNT(o.id) FILTER (
          WHERE o.payment_status = 'PAID'
        )::INTEGER AS paid_orders,

        COALESCE(
          SUM(o.total_amount) FILTER (
            WHERE o.payment_status = 'PAID'
          ), 0
        ) AS total_spent,

        MAX(o.placed_at) AS last_order_date

      FROM users u

      LEFT JOIN orders o ON o.user_id = u.id

      WHERE u.id = :customerId
        AND u.account_type = 'CUSTOMER'

      GROUP BY u.id
    `,
    {
      replacements: { customerId },
      type: QueryTypes.SELECT,
    }
  );

  if (!customer) {
    const error = new Error('Customer not found.');
    error.statusCode = 404;
    throw error;
  }

  return customer;
};

const getCustomerOrders = async (customerId, filters = {}) => {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(filters.limit) || 20, 1),
    100
  );
  const offset = (page - 1) * limit;

  const orders = await sequelize.query(
    `
      SELECT
        o.id,
        o.order_number,
        o.status,
        o.payment_method,
        o.payment_status,
        o.subtotal,
        o.discount_amount,
        o.shipping_amount,
        o.tax_amount,
        o.total_amount,
        o.currency,
        o.placed_at,

        i.id AS invoice_id,
        i.invoice_number,
        i.invoice_url,
        i.issued_at

      FROM orders o

      LEFT JOIN invoices i ON i.order_id = o.id

      WHERE o.user_id = :customerId

      ORDER BY o.placed_at DESC

      LIMIT :limit OFFSET :offset
    `,
    {
      replacements: { customerId, limit, offset },
      type: QueryTypes.SELECT,
    }
  );

  const [countResult] = await sequelize.query(
    `
      SELECT COUNT(*)::INTEGER AS total
      FROM orders
      WHERE user_id = :customerId
    `,
    {
      replacements: { customerId },
      type: QueryTypes.SELECT,
    }
  );

  return {
    orders,
    pagination: {
      total: countResult.total,
      page,
      limit,
      totalPages: Math.ceil(countResult.total / limit),
    },
  };
};

const getCustomerPurchases = async (customerId, filters = {}) => {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(filters.limit) || 20, 1),
    100
  );
  const offset = (page - 1) * limit;

  const purchases = await sequelize.query(
    `
      SELECT
        o.id AS order_id,
        o.order_number,
        o.status AS order_status,
        o.payment_status,
        o.placed_at,

        oi.id AS order_item_id,
        oi.item_type,
        oi.reference_id,
        oi.product_name,
        oi.sku,
        oi.quantity,
        oi.unit_price,
        oi.line_total,
        oi.item_snapshot

      FROM orders o

      INNER JOIN order_items oi ON oi.order_id = o.id

      WHERE o.user_id = :customerId

      ORDER BY o.placed_at DESC

      LIMIT :limit OFFSET :offset
    `,
    {
      replacements: { customerId, limit, offset },
      type: QueryTypes.SELECT,
    }
  );

  const [countResult] = await sequelize.query(
    `
      SELECT COUNT(*)::INTEGER AS total
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE o.user_id = :customerId
    `,
    {
      replacements: { customerId },
      type: QueryTypes.SELECT,
    }
  );

  return {
    purchases,
    pagination: {
      total: countResult.total,
      page,
      limit,
      totalPages: Math.ceil(countResult.total / limit),
    },
  };
};

const getCustomerInvoices = async (customerId) => {
  return sequelize.query(
    `
      SELECT
        o.id AS order_id,
        o.order_number,
        o.placed_at,

        i.id AS invoice_id,
        i.invoice_number,
        i.invoice_url,
        i.issued_at,
        i.email_status,
        i.emailed_at

      FROM orders o

      INNER JOIN invoices i ON i.order_id = o.id

      WHERE o.user_id = :customerId

      ORDER BY i.issued_at DESC
    `,
    {
      replacements: { customerId },
      type: QueryTypes.SELECT,
    }
  );
};

module.exports = {
  getCustomerList,
  getCustomerDetails,
  getCustomerOrders,
  getCustomerPurchases,
  getCustomerInvoices,
};
