const orderService = require('../../services/order/order.service');
const cartService = require('../../services/order/cart.service');
const { ORDER_STATUSES } = require('../../validators/order/order.validator');

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isProduction = process.env.NODE_ENV === 'production';

const mergeGuestCartIfPresent = async (req, res) => {
  const candidates = [
    req.body?.guest_token,
    req.query?.guest_token,
    req.headers['x-guest-token'],
    req.cookies?.guest_cart_token,
  ];
  const guestToken = candidates.find(
    (val) => typeof val === 'string' && UUID_REGEX.test(val.trim())
  )?.trim();

  if (guestToken) {
    await cartService.mergeGuestCartToUser(req.user.id, guestToken);
    if (req.cookies?.guest_cart_token) {
      res.clearCookie('guest_cart_token', {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        path: '/',
      });
    }
  }
};

exports.saveCheckoutContact = async (req, res, next) => {
  try {
    await mergeGuestCartIfPresent(req, res);
    const result = await orderService.saveCheckoutContact(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Contact details saved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.saveCheckoutAddress = async (req, res, next) => {
  try {
    await mergeGuestCartIfPresent(req, res);
    const result = await orderService.saveCheckoutAddress(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Delivery address saved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.saveCheckoutSchedule = async (req, res, next) => {
  try {
    await mergeGuestCartIfPresent(req, res);
    const result = await orderService.saveCheckoutSchedule(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Delivery schedule saved and order summary prepared successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCheckoutSummary = async (req, res, next) => {
  try {
    await mergeGuestCartIfPresent(req, res);
    const result = await orderService.proceedToCheckout(
      req.user.id,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: 'Checkout summary fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.checkoutPay = async (req, res, next) => {
  try {
    await mergeGuestCartIfPresent(req, res);
    const result = await orderService.checkoutPay(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message:
        result.order?.payment_status === 'PAID'
          ? 'Payment completed and order confirmed successfully'
          : 'Order placed and payment initiated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.proceedToCheckout = async (req, res, next) => {
  try {
    await mergeGuestCartIfPresent(req, res);
    const result = await orderService.proceedToCheckout(
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Checkout summary prepared successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.placeOrder = async (req, res, next) => {
  try {
    await mergeGuestCartIfPresent(req, res);
    const result = await orderService.placeOrder(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const result = await orderService.getAllOrders(
      req.query,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: 'Orders fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const result = await orderService.getMyOrders(
      req.user.id,
      req.query.page,
      req.query.limit,
      {
        status: req.query.status,
        payment_status: req.query.payment_status,
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Orders fetched successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrderStatuses = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Order statuses fetched successfully',
    data: {
      statuses: ORDER_STATUSES,
    },
  });
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const order = await orderService.updateOrderStatus(
      req.params.id,
      req.body.status
    );

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(
      req.user,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Order fetched successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await orderService.cancelOrder(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
