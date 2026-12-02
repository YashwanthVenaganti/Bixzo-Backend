'use strict';

const { sequelize } = require('../../models');
const { QueryTypes } = require('sequelize');
const inventoryService = require('../inventory.service');

const getDateRange = (from, to) => {
    const now = new Date();

    const startDate = from
        ? new Date(`${from}T00:00:00.000Z`)
        : new Date(Date.UTC(now.getUTCFullYear(), 0, 1));

    let endDate;

    if (to) {
        endDate = new Date(`${to}T00:00:00.000Z`);

endDate.setUTCDate(endDate.getUTCDate() + 1);
    } else {

        endDate = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() + 1
        ));
    }

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        startDate >= endDate
    ) {
        const error = new Error('Invalid date range.');
        error.statusCode = 400;
        throw error;
    }

    return { startDate, endDate };
};

const getLimit = (value, defaultValue = 10, max = 50) => {
    const parsed = Number.parseInt(value, 10);

    if (!Number.isInteger(parsed) || parsed < 1) {
        return defaultValue;
    }

    return Math.min(parsed, max);
};

const getPagination = (filters = {}, defaultLimit = 20, maxLimit = 100) => {
    const page = getLimit(filters.page, 1, 1000000);
    const limit = getLimit(filters.limit, defaultLimit, maxLimit);

    return {
        page,
        limit,
        offset: (page - 1) * limit,
    };
};

const getOverview = async (filters = {}) => {
    const { startDate, endDate } = getDateRange(
        filters.from,
        filters.to
    );

    const [[overview], [customers], inventoryOverview] = await Promise.all([
        sequelize.query(
            `
            SELECT
                COUNT(*)::INTEGER AS total_orders,

                COUNT(*) FILTER (
                    WHERE status = 'PENDING'
                )::INTEGER AS pending_orders,

                COUNT(*) FILTER (
                    WHERE status = 'CONFIRMED'
                )::INTEGER AS confirmed_orders,

                COUNT(*) FILTER (
                    WHERE status = 'PROCESSING'
                )::INTEGER AS processing_orders,

                COUNT(*) FILTER (
                    WHERE status = 'SHIPPED'
                )::INTEGER AS shipped_orders,

                COUNT(*) FILTER (
                    WHERE status = 'OUT_FOR_DELIVERY'
                )::INTEGER AS out_for_delivery_orders,

                COUNT(*) FILTER (
                    WHERE status = 'DELIVERED'
                )::INTEGER AS delivered_orders,

                COUNT(*) FILTER (
                    WHERE status = 'NOT_DELIVERED'
                )::INTEGER AS not_delivered_orders,

                COUNT(*) FILTER (
                    WHERE status = 'CANCELLED'
                )::INTEGER AS cancelled_orders,

                COUNT(*) FILTER (
                    WHERE status = 'RETURNED'
                )::INTEGER AS returned_orders,

                COUNT(*) FILTER (
                    WHERE payment_status = 'PAID'
                )::INTEGER AS paid_orders,

                COUNT(*) FILTER (
                    WHERE payment_status = 'PENDING'
                )::INTEGER AS unpaid_orders,

                COUNT(*) FILTER (
                    WHERE payment_status = 'FAILED'
                )::INTEGER AS failed_payment_orders,

                COUNT(*) FILTER (
                    WHERE payment_status = 'REFUNDED'
                )::INTEGER AS refunded_orders,

                COALESCE(
                    SUM(total_amount) FILTER (
                        WHERE payment_status = 'PAID'
                    ),
                    0
                ) AS revenue,

                COALESCE(
                    AVG(total_amount) FILTER (
                        WHERE payment_status = 'PAID'
                    ),
                    0
                ) AS average_order_value

            FROM orders

            WHERE COALESCE(placed_at, created_at) >= :startDate
              AND COALESCE(placed_at, created_at) < :endDate
            `,
            {
                replacements: { startDate, endDate },
                type: QueryTypes.SELECT,
            }
        ),
        sequelize.query(
            `
            SELECT
                COUNT(*) FILTER (
                    WHERE created_at >= :startDate
                      AND created_at < :endDate
                )::INTEGER AS new_customers,

                COUNT(*)::INTEGER AS total_customers

            FROM users

            WHERE account_type = 'CUSTOMER'
            `,
            {
                replacements: { startDate, endDate },
                type: QueryTypes.SELECT,
            }
        ),
        getInventoryOverview(),
    ]);

    return {
        ...overview,
        ...customers,
        low_stock: inventoryOverview.low_stock,
        out_of_stock: inventoryOverview.out_of_stock,
        low_stock_alerts: inventoryOverview.low_stock_alerts,
        inventory: inventoryOverview,
        date_range: {
            from: startDate,
            to: new Date(endDate.getTime() - 1),
        },
    };
};

const getSalesAnalytics = async (filters = {}) => {
    const { startDate, endDate } = getDateRange(
        filters.from,
        filters.to
    );

    const groupBy = filters.groupBy || 'month';

    const allowedGroupBy = ['day', 'month', 'year'];

    if (!allowedGroupBy.includes(groupBy)) {
        const error = new Error(
            'groupBy must be day, month or year.'
        );
        error.statusCode = 400;
        throw error;
    }

const sales = await sequelize.query(
        `
        SELECT
            DATE_TRUNC(
                '${groupBy}',
                COALESCE(placed_at, created_at)
            ) AS period,

            COUNT(*)::INTEGER AS order_count,

            COALESCE(SUM(total_amount), 0) AS revenue

        FROM orders

        WHERE payment_status = 'PAID'
          AND COALESCE(placed_at, created_at) >= :startDate
          AND COALESCE(placed_at, created_at) < :endDate

        GROUP BY DATE_TRUNC(
            '${groupBy}',
            COALESCE(placed_at, created_at)
        )

        ORDER BY period ASC
        `,
        {
            replacements: { startDate, endDate },
            type: QueryTypes.SELECT,
        }
    );

    return sales;
};

const getOrderStatistics = async (filters = {}) => {
    const { startDate, endDate } = getDateRange(
        filters.from,
        filters.to
    );

    return sequelize.query(
        `
        SELECT
            status,
            COUNT(*)::INTEGER AS order_count

        FROM orders

        WHERE COALESCE(placed_at, created_at) >= :startDate
          AND COALESCE(placed_at, created_at) < :endDate

        GROUP BY status

        ORDER BY order_count DESC
        `,
        {
            replacements: { startDate, endDate },
            type: QueryTypes.SELECT,
        }
    );
};

const getTopProducts = async (filters = {}) => {
    const { startDate, endDate } = getDateRange(
        filters.from,
        filters.to
    );

    const limit = getLimit(filters.limit, 10, 50);

    return sequelize.query(
        `
        SELECT
            oi.item_type,
            oi.reference_id,
            oi.product_name,
            oi.sku,

            SUM(oi.quantity)::INTEGER AS units_sold,

            COALESCE(SUM(oi.line_total), 0) AS revenue

        FROM order_items oi

        INNER JOIN orders o
            ON o.id = oi.order_id

        WHERE o.payment_status = 'PAID'
          AND COALESCE(o.placed_at, o.created_at) >= :startDate
          AND COALESCE(o.placed_at, o.created_at) < :endDate

        GROUP BY
            oi.item_type,
            oi.reference_id,
            oi.product_name,
            oi.sku

        ORDER BY
            units_sold DESC,
            revenue DESC

        LIMIT :limit
        `,
        {
            replacements: {
                startDate,
                endDate,
                limit,
            },
            type: QueryTypes.SELECT,
        }
    );
};

const getTopCustomers = async (filters = {}) => {
    const { startDate, endDate } = getDateRange(
        filters.from,
        filters.to
    );

    const limit = getLimit(filters.limit, 10, 50);

    return sequelize.query(
        `
        SELECT
            u.id AS customer_id,
            u.first_name,
            u.last_name,
            u.email,
            u.phone,

            COUNT(o.id)::INTEGER AS total_orders,

            COALESCE(SUM(o.total_amount), 0) AS total_spent

        FROM users u

        INNER JOIN orders o
            ON o.user_id = u.id

        WHERE u.account_type = 'CUSTOMER'
          AND o.payment_status = 'PAID'
          AND COALESCE(o.placed_at, o.created_at) >= :startDate
          AND COALESCE(o.placed_at, o.created_at) < :endDate

        GROUP BY
            u.id,
            u.first_name,
            u.last_name,
            u.email,
            u.phone

        ORDER BY
            total_spent DESC,
            total_orders DESC

        LIMIT :limit
        `,
        {
            replacements: {
                startDate,
                endDate,
                limit,
            },
            type: QueryTypes.SELECT,
        }
    );
};

const getRecentOrders = async (filters = {}) => {
    const limit = getLimit(filters.limit, 10, 50);

    return sequelize.query(
        `
        SELECT
            o.id,
            o.order_number,
            o.status,
            o.payment_method,
            o.payment_status,
            o.total_amount,
            o.currency,
            o.placed_at,
            o.created_at,

            COALESCE(o.placed_at, o.created_at) AS order_date,

            u.id AS customer_id,
            u.first_name,
            u.last_name,
            u.email,
            u.phone,

            i.invoice_number,
            i.invoice_url

        FROM orders o

        LEFT JOIN users u
            ON u.id = o.user_id

        LEFT JOIN invoices i
            ON i.order_id = o.id

        ORDER BY
            COALESCE(o.placed_at, o.created_at) DESC

        LIMIT :limit
        `,
        {
            replacements: { limit },
            type: QueryTypes.SELECT,
        }
    );
};

const getInventoryOverview = async () => {
    const summary = await inventoryService.getInventorySummary();

    return {
        total_inventory_records: summary.total_inventory_records,
        stocked_inventory_records: summary.stocked_inventory_records,
        total_product_boxes: summary.total_product_boxes,
        total_mixzo_products: summary.total_mixzo_products,
        total_standard_products: summary.total_standard_products,
        out_of_stock: summary.out_of_stock_products,
        low_stock: summary.low_stock_products,
        in_stock: summary.in_stock_products,
        low_stock_alerts:
            summary.low_stock_products + summary.out_of_stock_products,
        out_of_stock_products: summary.out_of_stock_products,
        low_stock_products: summary.low_stock_products,
        in_stock_products: summary.in_stock_products,
        total_quantity_on_hand: summary.total_on_hand_stock,
        total_quantity_reserved: summary.total_reserved_stock,
        total_quantity_damaged: summary.total_damaged_stock,
        total_available_quantity: summary.total_available_stock,
        catalog_counts: summary.catalog_counts,
    };
};

const getLowStockItems = async (filters = {}) => {
    const { page, limit } = getPagination(filters);
    const result = await inventoryService.getLowStockInventory({
        ...filters,
        page,
        limit,
    });

    return {
        items: result.rows,
        pagination: {
            page,
            limit,
            total: result.count,
            totalPages: Math.ceil(result.count / limit),
        },
    };
};

module.exports = {
    getOverview,
    getSalesAnalytics,
    getOrderStatistics,
    getTopProducts,
    getTopCustomers,
    getRecentOrders,
    getInventoryOverview,
    getLowStockItems,
};
