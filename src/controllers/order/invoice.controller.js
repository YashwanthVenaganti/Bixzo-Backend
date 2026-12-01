const { Order, Invoice } = require('../../models');
const invoiceService = require('../../services/order/invoice.service');

const getRequestBaseUrl = (req) => {
  const configured =
    process.env.BACKEND_URL ||
    process.env.API_URL ||
    process.env.APP_URL ||
    '';

  if (configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }

  const host = req.get('host');
  return host ? `${req.protocol}://${host}` : null;
};

const attachPublicInvoiceUrl = (invoice, req) => {
  if (!invoice || !invoice.invoice_number) return invoice;

  const publicUrl = invoiceService.buildPublicInvoiceUrl(
    invoice.invoice_number,
    getRequestBaseUrl(req)
  );

  if (typeof invoice.setDataValue === 'function') {
    invoice.setDataValue('invoice_url', publicUrl);
  } else {
    invoice.invoice_url = publicUrl;
  }

  return invoice;
};

exports.getAllInvoices = async (req, res, next) => {
  try {
    const result = await invoiceService.getAllInvoices(
      req.query,
      req.user
    );

    if (Array.isArray(result?.invoices)) {
      result.invoices.forEach((inv) => attachPublicInvoiceUrl(inv, req));
    }

    return res.status(200).json({
      success: true,
      message: 'Invoices fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await invoiceService.getInvoiceById(
      req.params.id,
      req.user
    );

    attachPublicInvoiceUrl(invoice, req);

    return res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

exports.getInvoice = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      where: {
        id: req.params.orderId,
        user_id: req.user.id,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const invoice = await Invoice.findOne({
      where: { order_id: order.id },
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not available yet',
      });
    }

    attachPublicInvoiceUrl(invoice, req);

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

exports.getPublicInvoicePdf = async (req, res, next) => {
  try {
    const { pdfBuffer, invoiceNumber } =
      await invoiceService.getPublicInvoicePdf(req.params.identifier);

    const disposition =
      req.query.download === 'true' ? 'attachment' : 'inline';

res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Security-Policy', 'frame-ancestors *');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${invoiceNumber}.pdf"`
    );
    res.setHeader('Content-Length', pdfBuffer.length);

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

exports.downloadInvoice = async (req, res, next) => {
  try {
    const isCustomer = req.user?.account_type === 'CUSTOMER';
    const userId = isCustomer ? req.user.id : null;

    if (req.query.redirect === 'true') {
      const where = { id: req.params.orderId };
      if (userId) where.user_id = userId;

      const order = await Order.findOne({ where });
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }

      const invoice = await Invoice.findOne({
        where: { order_id: order.id },
      });

      if (!invoice || !invoice.invoice_number) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not available yet',
        });
      }

      attachPublicInvoiceUrl(invoice, req);

      return res.redirect(invoice.invoice_url);
    }

    const { pdfBuffer, invoiceNumber } =
      await invoiceService.getInvoicePdfBuffer(req.params.orderId, userId);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${invoiceNumber}.pdf"`
    );
    res.setHeader('Content-Length', pdfBuffer.length);

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
