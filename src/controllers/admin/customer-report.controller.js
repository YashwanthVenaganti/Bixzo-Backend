
'use strict';

const customerReportService = require('../../services/admin/customer-report.service');

const handle = (callback) => async (req, res, next) => {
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

const getCustomers = handle((req) =>
  customerReportService.getCustomerList(req.query)
);

const getCustomerDetails = handle((req) =>
  customerReportService.getCustomerDetails(req.params.id)
);

const getCustomerOrders = handle((req) =>
  customerReportService.getCustomerOrders(
    req.params.id,
    req.query
  )
);

const getCustomerPurchases = handle((req) =>
  customerReportService.getCustomerPurchases(
    req.params.id,
    req.query
  )
);

const getCustomerInvoices = handle((req) =>
  customerReportService.getCustomerInvoices(req.params.id)
);

module.exports = {
  getCustomers,
  getCustomerDetails,
  getCustomerOrders,
  getCustomerPurchases,
  getCustomerInvoices,
};
