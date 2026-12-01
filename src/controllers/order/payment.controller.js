
const paymentService = require('../../services/order/payment.service');

exports.createMockPayment = async (req, res, next) => {
  try {
    const result = await paymentService.createMockPayment(
      req.params.orderId,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: 'Dummy payment session created',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.simulatePayment = async (req, res, next) => {
  try {
    const result = await paymentService.simulatePayment(
      req.params.transactionId,
      req.user.id,
      req.body.result
    );

    res.status(200).json({
      success: true,
      message:
        req.body.result === 'SUCCESS'
          ? 'Dummy payment successful'
          : 'Dummy payment failed',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getPaymentByOrder = async (req, res, next) => {
  try {
    const payments = await paymentService.getPaymentByOrder(
      req.params.orderId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllPayments = async (req, res, next) => {
  try {
    const result = await paymentService.getAllPayments(
      req.query,
      req.user
    );

    res.status(200).json({
      success: true,
      message: 'Payments fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getPaymentById = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentById(
      req.params.id,
      req.user
    );

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};
