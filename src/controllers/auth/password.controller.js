const passwordService = require('../../services/password.service');

const forgotPassword = async (req, res, next) => {
  try {
    const result = await passwordService.forgotPassword(
      req.body.email
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const result = await passwordService.resetPassword(
      req.body.email,
      req.body.otp,
      req.body.new_password
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const result = await passwordService.changePassword(
      req.user.id,
      req.body.current_password,
      req.body.new_password
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  forgotPassword,
  resetPassword,
  changePassword,
};
