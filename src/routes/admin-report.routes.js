'use strict';

const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/admin/dashboard.controller');
const customerReportController = require('../controllers/admin/customer-report.controller');

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
    dashboardQuerySchema,
    paginationSchema,
    customerIdSchema,
} = require('../validators/admin/report.validator');

router.use(protect);

router.get(
    '/dashboard/overview',
    authorizePermission('DASHBOARD_VIEW'),
    validate(dashboardQuerySchema, 'query'),
    dashboardController.getOverview
);

router.get(
    '/dashboard/sales',
    authorizePermission('DASHBOARD_VIEW'),
    validate(dashboardQuerySchema, 'query'),
    dashboardController.getSalesAnalytics
);

router.get(
    '/dashboard/order-statistics',
    authorizePermission('DASHBOARD_VIEW'),
    validate(dashboardQuerySchema, 'query'),
    dashboardController.getOrderStatistics
);

router.get(
    '/dashboard/top-products',
    authorizePermission('DASHBOARD_VIEW'),
    validate(dashboardQuerySchema, 'query'),
    dashboardController.getTopProducts
);

router.get(
    '/dashboard/top-customers',
    authorizePermission('DASHBOARD_VIEW'),
    validate(dashboardQuerySchema, 'query'),
    dashboardController.getTopCustomers
);

router.get(
    '/dashboard/recent-orders',
    authorizePermission('DASHBOARD_VIEW'),
    validate(dashboardQuerySchema, 'query'),
    dashboardController.getRecentOrders
);

router.get(
    '/dashboard/inventory',
    authorizePermission('DASHBOARD_VIEW'),
    dashboardController.getInventoryOverview
);

router.get(
    '/dashboard/low-stock',
    authorizePermission('DASHBOARD_VIEW'),
    validate(paginationSchema, 'query'),
    dashboardController.getLowStockItems
);

router.get(
    '/customers',
    authorizePermission('USER_VIEW'),
    validate(paginationSchema, 'query'),
    customerReportController.getCustomers
);

router.get(
    '/customers/:id',
    authorizePermission('USER_VIEW'),
    validate(customerIdSchema, 'params'),
    customerReportController.getCustomerDetails
);

router.get(
    '/customers/:id/orders',
    authorizePermission('USER_VIEW'),
    validate(customerIdSchema, 'params'),
    validate(paginationSchema, 'query'),
    customerReportController.getCustomerOrders
);

router.get(
    '/customers/:id/purchases',
    authorizePermission('USER_VIEW'),
    validate(customerIdSchema, 'params'),
    validate(paginationSchema, 'query'),
    customerReportController.getCustomerPurchases
);

router.get(
    '/customers/:id/invoices',
    authorizePermission('USER_VIEW'),
    validate(customerIdSchema, 'params'),
    validate(paginationSchema, 'query'),
    customerReportController.getCustomerInvoices
);

module.exports = router;
