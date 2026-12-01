
'use strict';

const dashboardService = require('../../services/admin/dashboard.service');

const handle = (callback) => {
    return async (req, res, next) => {
        try {
            const data = await callback(req);

            return res.status(200).json({
                success: true,
                data,
            });
        } catch (error) {
            next(error);
        }
    };
};

const getOverview = handle((req) =>
    dashboardService.getOverview(req.query)
);

const getSalesAnalytics = handle((req) =>
    dashboardService.getSalesAnalytics(req.query)
);

const getOrderStatistics = handle((req) =>
    dashboardService.getOrderStatistics(req.query)
);

const getTopProducts = handle((req) =>
    dashboardService.getTopProducts(req.query)
);

const getTopCustomers = handle((req) =>
    dashboardService.getTopCustomers(req.query)
);

const getRecentOrders = handle((req) =>
    dashboardService.getRecentOrders(req.query)
);

const getInventoryOverview = handle(() =>
    dashboardService.getInventoryOverview()
);

const getLowStockItems = handle((req) =>
    dashboardService.getLowStockItems(req.query)
);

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
