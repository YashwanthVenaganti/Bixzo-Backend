const cartService = require('../../services/order/cart.service');

const handle = (fn, message, statusCode = 200) => {
  return async (req, res, next) => {
    try {
      const data = await fn(req);

      return res.status(statusCode).json({
        success: true,
        message,
        data,
      });
    } catch (error) {
      next(error);
    }
  };
};

exports.getCart = handle(
  (req) => cartService.getCart(req.user.id),
  'Cart fetched successfully'
);

exports.addToCart = handle(
  (req) => cartService.addToCart(req.user.id, req.body),
  'Item added to cart successfully',
  201
);

exports.updateCartItem = handle(
  (req) =>
    cartService.updateCartItem(
      req.user.id,
      req.params.itemId,
      req.body.quantity
    ),
  'Cart item updated successfully'
);

exports.removeCartItem = handle(
  (req) =>
    cartService.removeCartItem(
      req.user.id,
      req.params.itemId
    ),
  'Cart item removed successfully'
);

exports.clearCart = handle(
  (req) => cartService.clearCart(req.user.id),
  'Cart cleared successfully'
);

exports.applyCoupon = handle(
  (req) =>
    cartService.applyCouponToCart(
      req.user.id,
      req.body.code
    ),
  'Coupon applied successfully'
);

exports.removeCoupon = handle(
  (req) => cartService.removeCouponFromCart(req.user.id),
  'Coupon removed successfully'
);
