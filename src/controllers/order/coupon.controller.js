const couponService = require('../../services/coupon.service');

const applyCoupon = async (req, res, next) => {
  try {
    const result = await couponService.applyCoupon(
      req.user.id,
      req.body.code
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const removeCoupon = async (req, res, next) => {
  try {
    const result = await couponService.removeCoupon(req.user.id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyCoupon,
  removeCoupon,
};