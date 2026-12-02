const authService = require('../../services/auth/auth.service');
const verificationService = require('../../services/verification.service');
const cartService = require('../../services/order/cart.service');
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isProduction = process.env.NODE_ENV === 'production';

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/api/v1/auth',
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

const register = async (req, res, next) => {
  try {
    const user = await authService.register(req.body);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const deviceInfo = {
      device_name: req.get('x-device-name') || null,
      device_type: req.body.device_type || 'OTHER',
      browser: req.get('x-browser') || null,
      operating_system: req.get('x-operating-system') || null,
      ip_address: req.ip,
      user_agent: req.get('user-agent') || null,
    };

    const result = await authService.login(req.body, deviceInfo);

    const guestToken = [req.body?.guest_token, req.query?.guest_token, req.headers['x-guest-token'], req.cookies?.guest_cart_token].find((v) => typeof v === 'string' && UUID_REGEX.test(v.trim()))?.trim();
    if (guestToken) {
      await cartService.mergeGuestCartToUser(result.user.id, guestToken).catch(() => {});
      if (req.cookies?.guest_cart_token) {
        res.clearCookie('guest_cart_token', { httpOnly: true, secure: isProduction, sameSite: isProduction ? 'none' : 'lax', path: '/' });
      }
    }

    res.cookie(
      'refreshToken',
      result.refreshToken,
      refreshCookieOptions
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
        permissions: result.permissions,
        sidebar: result.sidebar,
        accessToken: result.accessToken,
        sessionId: result.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.refreshToken;

    const result = await authService.refreshAccessToken(rawToken);

    res.cookie(
      'refreshToken',
      result.refreshToken,
      refreshCookieOptions
    );

    return res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    res.clearCookie('refreshToken', refreshCookieOptions);
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const sessionId = req.user.sessionId;

    if (!sessionId) {
      const error = new Error('Session information is missing');
      error.statusCode = 401;
      throw error;
    }

    const result = await authService.logout(
      req.user.id,
      sessionId
    );

    res.clearCookie('refreshToken', refreshCookieOptions);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const data = await authService.getMe(req.user.id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getMySidebar = async (req, res, next) => {
  try {
    const data = await authService.getMe(req.user.id);

    return res.status(200).json({
      success: true,
      data: {
        roles: data.roles,
        permissions: data.permissions,
        sidebar: data.sidebar,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  getMySidebar,
  refreshToken,
  logout,
};
