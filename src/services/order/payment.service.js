const crypto = require('crypto');
const { Op } = require('sequelize');

const {
  sequelize,
  User,
  Order,
  OrderItem,
  Invoice,
  Payment,
} = require('../../models');

const invoiceService = require('./invoice.service');
const emailService = require('./order-email.service');
const {
  enrichOrdersWithProductBoxDetails,
  buildOrderResponsePayload,
} = require('./order-summary.helper');

const ensureDummyPaymentsEnabled = () => {
  if (process.env.NODE_ENV === 'production') {
    const error = new Error(
      'Dummy payments are disabled in production'
    );

    error.statusCode = 403;
    throw error;
  }
};

const generateTransactionId = () => {
  return `DUMMY_${Date.now()}_${crypto
    .randomBytes(4)
    .toString('hex')
    .toUpperCase()}`;
};

const createMockPayment = async (orderId, userId) => {
  ensureDummyPaymentsEnabled();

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

    if (order.payment_method !== 'ONLINE') {
      throw new Error('This order does not use online payment');
    }

    if (order.payment_status === 'PAID') {
      throw new Error('Order is already paid');
    }

    if (order.status === 'CANCELLED') {
      throw new Error('Cancelled orders cannot be paid');
    }

    const existingPayment = await Payment.findOne({
      where: {
        order_id: order.id,
        status: 'PENDING',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (existingPayment) {
      return {
        payment: existingPayment,
        checkout: {
          transaction_id: existingPayment.transaction_id,
          amount: Number(existingPayment.amount),
          currency: existingPayment.currency,
          gateway: 'DUMMY',
          test_mode: true,
        },
      };
    }

    const payment = await Payment.create(
      {
        order_id: order.id,
        user_id: userId,
        payment_method: 'ONLINE',
        gateway: 'DUMMY',
        transaction_id: generateTransactionId(),
        amount: order.total_amount,
        currency: order.currency || 'INR',
        status: 'PENDING',
        gateway_response: {
          mode: 'TEST',
          message: 'Dummy payment session created',
        },
      },
      { transaction }
    );

    return {
      payment,
      checkout: {
        transaction_id: payment.transaction_id,
        amount: Number(payment.amount),
        currency: payment.currency,
        gateway: 'DUMMY',
        test_mode: true,
      },
    };
  });
};

const simulatePayment = async (transactionId, userId, result) => {
  ensureDummyPaymentsEnabled();

  if (!['SUCCESS', 'FAILED'].includes(result)) {
    throw new Error('Invalid simulated payment result');
  }

  const paymentResult = await sequelize.transaction(async (transaction) => {
    const payment = await Payment.findOne({
      where: {
        transaction_id: transactionId,
        user_id: userId,
        gateway: 'DUMMY',
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!payment) {
      throw new Error('Payment transaction not found');
    }

    const order = await Order.findByPk(payment.order_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (payment.status !== 'PENDING') {
      throw new Error(
        `Payment already processed with status ${payment.status}`
      );
    }

    if (order.status === 'CANCELLED') {
      throw new Error('Cancelled orders cannot be paid');
    }

    if (Number(payment.amount) !== Number(order.total_amount)) {
      throw new Error('Payment amount does not match order amount');
    }

    const now = new Date();

    if (result === 'SUCCESS') {
      payment.status = 'SUCCESS';
      payment.paid_at = now;

      payment.gateway_response = {
        mode: 'TEST',
        result: 'SUCCESS',
        message: 'Dummy payment successful',
        processed_at: now.toISOString(),
      };

      order.payment_status = 'PAID';
      order.status = 'CONFIRMED';
    } else {
      payment.status = 'FAILED';
      payment.failed_at = now;

      payment.gateway_response = {
        mode: 'TEST',
        result: 'FAILED',
        message: 'Dummy payment failed',
        processed_at: now.toISOString(),
      };

      order.payment_status = 'FAILED';
      order.status = 'PENDING';
    }

    await payment.save({ transaction });
    await order.save({ transaction });

    return {
      payment,
      order,
    };
  });

  let invoice = null;
  let invoiceEmailSent = false;
  let invoiceError = null;

  if (result === 'SUCCESS') {
    try {
      invoice = await invoiceService.generateAndSaveInvoice(
        paymentResult.order.id
      );

      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('Customer not found for invoice email');
      }

      const recipientEmail = paymentResult.order.shipping_address?.email || user.email;
      const recipientName = paymentResult.order.shipping_address?.name || user.first_name;

      await emailService.sendInvoiceEmail({
        email: recipientEmail,
        customerName: recipientName,
        orderNumber: paymentResult.order.order_number,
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

      console.error(
        'Invoice processing failed after payment:',
        error.message
      );
    }
  }

  const updatedOrder = await Order.findByPk(paymentResult.order.id, {
    include: [
      { model: OrderItem, as: 'items' },
      { model: Invoice, as: 'invoice' },
      { model: Payment, as: 'payments' },
    ],
  });

  await enrichOrdersWithProductBoxDetails(updatedOrder);

  return {
    payment: paymentResult.payment,
    order: updatedOrder,
    ...buildOrderResponsePayload(updatedOrder),
    invoice,
    invoice_email_sent: invoiceEmailSent,
    invoice_error: invoiceError,
  };
};

const getPaymentByOrder = async (orderId, userId) => {
  const order = await Order.findOne({
    where: {
      id: orderId,
      user_id: userId,
    },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  return Payment.findAll({
    where: {
      order_id: orderId,
      user_id: userId,
    },
    order: [['created_at', 'DESC']],
  });
};

const getAllPayments = async (query = {}, currentUser = null) => {
  const {
    page = 1,
    limit = 20,
    status,
    payment_method,
    gateway,
    search,
    from,
    to,
    order_id,
    user_id,
  } = query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const where = {};

  if (currentUser && currentUser.account_type === 'CUSTOMER') {
    where.user_id = currentUser.id;
  } else if (user_id) {
    where.user_id = user_id;
  }

  if (status) where.status = status;
  if (payment_method) where.payment_method = payment_method;
  if (gateway) where.gateway = gateway;
  if (order_id) where.order_id = order_id;

  if (from || to) {
    where.created_at = {};
    if (from) where.created_at[Op.gte] = new Date(from);
    if (to) where.created_at[Op.lte] = new Date(to);
  }

  if (search && search.trim()) {
    where.transaction_id = { [Op.iLike]: `%${search.trim()}%` };
  }

  const result = await Payment.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
      },
      {
        model: Order,
        as: 'order',
        attributes: [
          'id',
          'order_number',
          'status',
          ['status', 'order_status'],
          'payment_status',
          'total_amount',
          'currency',
        ],
      },
    ],
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    distinct: true,
    order: [['created_at', 'DESC']],
  });

  return {
    total: result.count,
    page: pageNumber,
    limit: pageSize,
    totalPages: Math.ceil(result.count / pageSize),
    payments: result.rows,
  };
};

const getPaymentById = async (paymentId, currentUser = null) => {
  const where = { id: paymentId };

  if (currentUser && currentUser.account_type === 'CUSTOMER') {
    where.user_id = currentUser.id;
  }

  const payment = await Payment.findOne({
    where,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
      },
      {
        model: Order,
        as: 'order',
        attributes: [
          'id',
          'order_number',
          'status',
          ['status', 'order_status'],
          'payment_status',
          'total_amount',
          'currency',
          'created_at',
        ],
      },
    ],
  });

  if (!payment) {
    throw new Error('Payment not found');
  }

  return payment;
};

module.exports = {
  createMockPayment,
  simulatePayment,
  getPaymentByOrder,
  getAllPayments,
  getPaymentById,
};
