
const verificationService = require('../../services/verification.service');


const sendOTP = async (req, res, next) => {
  try {
    const result = await verificationService.createVerification(
      req.body.user_id,
      req.body.verification_type
    );

    res.status(200).json({
      success: true,
      message: 'Verification code sent successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const verifyOTP = async (req, res, next) => {
  try {
    const result = await verificationService.verifyOTP(
      req.body.user_id,
      req.body.verification_type,
      req.body.code
    );

    res.status(200).json({
      success: true,
      message: 'Verification completed successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
};
