const cartService = require('../../services/order/cart.service');

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isProduction = process.env.NODE_ENV === 'production';

const guestCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

const extractGuestToken = (req) => {
  const candidates = [
    req.body?.guest_token,
    req.query?.guest_token,
    req.headers['x-guest-token'],
    req.cookies?.guest_cart_token,
  ];

  for (const raw of candidates) {
    if (typeof raw === 'string' && UUID_REGEX.test(raw.trim())) {
      return raw.trim();
    }
  }

  return null;
};

const syncGuestCookie = (req, res, data) => {
  if (req.user) {
    if (req.cookies?.guest_cart_token) {
      res.clearCookie('guest_cart_token', guestCookieOptions);
    }
    return;
  }

  if (data?.guest_token) {
    res.setHeader('X-Guest-Token', data.guest_token);
    res.cookie('guest_cart_token', data.guest_token, guestCookieOptions);
  }
};

const handle = (fn, message, statusCode = 200) => {
  return async (req, res, next) => {
    try {
      const data = await fn(req);
      syncGuestCookie(req, res, data);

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
  (req) => cartService.getCart(req.user?.id || null, extractGuestToken(req)),
  'Cart fetched successfully'
);

exports.addToCart = handle(
  (req) =>
    cartService.addToCart(
      req.user?.id || null,
      req.body,
      extractGuestToken(req)
    ),
  'Item added to cart successfully',
  201
);

exports.updateCartItem = handle(
  (req) =>
    cartService.updateCartItem(
      req.user?.id || null,
      req.params.itemId,
      req.body.quantity,
      extractGuestToken(req)
    ),
  'Cart item updated successfully'
);

exports.removeCartItem = handle(
  (req) =>
    cartService.removeCartItem(
      req.user?.id || null,
      req.params.itemId,
      extractGuestToken(req)
    ),
  'Cart item removed successfully'
);

exports.clearCart = handle(
  (req) => cartService.clearCart(req.user?.id || null, extractGuestToken(req)),
  'Cart cleared successfully'
);

exports.applyCoupon = handle(
  async (req) => {
    const guestToken = extractGuestToken(req);
    if (guestToken) {
      await cartService.mergeGuestCartToUser(req.user.id, guestToken);
    }
    return cartService.applyCouponToCart(req.user.id, req.body.code);
  },
  'Coupon applied successfully'
);

exports.removeCoupon = handle(
  (req) => cartService.removeCouponFromCart(req.user.id),
  'Coupon removed successfully'
);
