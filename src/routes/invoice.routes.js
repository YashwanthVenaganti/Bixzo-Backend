'use strict';

const express = require('express');
const router = express.Router();

const { protect } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');

const invoiceController = require('../controllers/order/invoice.controller');
const {
  invoiceListSchema,
  invoiceIdSchema,
} = require('../validators/order/invoice.validator');

router.get(
  '/public/:identifier',
  invoiceController.getPublicInvoicePdf
);

router.use(protect);

router.get(
  '/',
  validate(invoiceListSchema, 'query'),
  invoiceController.getAllInvoices
);

router.get(
  '/:id',
  validate(invoiceIdSchema, 'params'),
  invoiceController.getInvoiceById
);

module.exports = router;
